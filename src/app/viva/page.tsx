"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import PaperToolLayout from "@/components/PaperToolLayout";
import { usePaperWorkspace } from "@/hooks/usePaperWorkspace";
import { authenticatedFetch } from "@/lib/api-client";
import { savePaperResource } from "@/lib/paper-content";
import {
  isVivaEvaluation,
  isVivaPreparation,
  type VivaEvaluation,
  type VivaPreparation,
} from "@/lib/research-types";
import styles from "@/components/PaperToolLayout.module.css";

function VivaContent() {
  const workspace = usePaperWorkspace();
  const [generated, setGenerated] = useState<{
    paperId: string;
    preparation: VivaPreparation;
  } | null>(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [practicePaperId, setPracticePaperId] = useState("");
  const [practiceIndex, setPracticeIndex] = useState(-1);
  const [studentAnswer, setStudentAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<VivaEvaluation | null>(null);
  const [evaluations, setEvaluations] = useState<VivaEvaluation[]>([]);

  const readyWorkspace = workspace.status === "ready" ? workspace : null;
  const cachedPreparation = readyWorkspace?.content.resources?.viva;
  const preparation =
    readyWorkspace && generated?.paperId === readyWorkspace.paperId
      ? generated.preparation
      : isVivaPreparation(cachedPreparation)
        ? cachedPreparation
        : null;
  const activePractice =
    readyWorkspace?.paperId === practicePaperId;
  const visiblePracticeIndex = activePractice ? practiceIndex : -1;
  const visibleEvaluation = activePractice ? evaluation : null;
  const visibleEvaluations = activePractice ? evaluations : [];
  const visibleAnswer = activePractice ? studentAnswer : "";
  const currentQuestion =
    preparation && visiblePracticeIndex >= 0
      ? preparation.questions[visiblePracticeIndex]
      : undefined;

  async function generateQuestions() {
    if (!readyWorkspace || working) return;
    setWorking(true);
    setError("");

    try {
      const response = await authenticatedFetch("/api/viva", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentText: readyWorkspace.content.text }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data
            ? data.error
            : undefined;
        throw new Error(
          typeof message === "string" ? message : "Viva questions could not be generated."
        );
      }

      if (
        !data ||
        typeof data !== "object" ||
        !("preparation" in data) ||
        !isVivaPreparation(data.preparation)
      ) {
        throw new Error("The AI returned invalid viva questions.");
      }

      setGenerated({
        paperId: readyWorkspace.paperId,
        preparation: data.preparation,
      });
      setPracticePaperId(readyWorkspace.paperId);
      setPracticeIndex(-1);
      setStudentAnswer("");
      setEvaluation(null);
      setEvaluations([]);
      await savePaperResource(
        readyWorkspace.userId,
        readyWorkspace.paperId,
        "viva",
        data.preparation
      );
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Viva question generation failed."
      );
    } finally {
      setWorking(false);
    }
  }

  async function submitAnswer() {
    if (
      !readyWorkspace ||
      !currentQuestion ||
      !studentAnswer.trim() ||
      working ||
      visibleEvaluation
    ) {
      return;
    }

    setWorking(true);
    setError("");

    try {
      const response = await authenticatedFetch("/api/viva/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentText: readyWorkspace.content.text,
          question: currentQuestion.question,
          suggestedAnswer: currentQuestion.suggestedAnswer,
          studentAnswer,
        }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data
            ? data.error
            : undefined;
        throw new Error(
          typeof message === "string" ? message : "The answer could not be evaluated."
        );
      }

      if (
        !data ||
        typeof data !== "object" ||
        !("evaluation" in data) ||
        !isVivaEvaluation(data.evaluation)
      ) {
        throw new Error("The AI returned invalid evaluation feedback.");
      }

      setEvaluation(data.evaluation);
      const updatedEvaluations = [...evaluations, data.evaluation];
      setEvaluations(updatedEvaluations);
      try {
        await savePaperResource(
          readyWorkspace.userId,
          readyWorkspace.paperId,
          "viva-practice",
          updatedEvaluations
        );
      } catch {
        setError("Feedback was generated but the practice record could not be saved in this browser.");
      }
    } catch (evaluationError) {
      setError(
        evaluationError instanceof Error
          ? evaluationError.message
          : "The answer could not be evaluated."
      );
    } finally {
      setWorking(false);
    }
  }

  function moveToNextQuestion() {
    if (!preparation) return;
    setPracticeIndex((index) => index + 1);
    setStudentAnswer("");
    setEvaluation(null);
  }

  return (
    <PaperToolLayout
      title="AI Viva Preparation"
      description="Review paper-based questions and practise one answer at a time with evidence-based feedback."
      activeHref="/learning"
    >
      {workspace.status === "loading" && (
        <p className={styles.status} role="status">Loading selected paper…</p>
      )}
      {(workspace.status === "missing" || workspace.status === "error") && (
        <div className={styles.notice} role="status">
          <p>{workspace.message}</p>
          <Link href="/dashboard">Open dashboard</Link>
        </div>
      )}
      {readyWorkspace && (
        <>
          <section className={styles.workspaceCard}>
            <h2>{readyWorkspace.paper.title}</h2>
            <p>{readyWorkspace.paper.fileName}</p>
            <div className={styles.toolbar}>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={generateQuestions}
                disabled={working}
              >
                {working
                  ? "Preparing questions…"
                  : preparation
                    ? "Regenerate questions"
                    : "Generate viva questions"}
              </button>
              {preparation && visiblePracticeIndex < 0 && (
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => {
                    setPracticePaperId(readyWorkspace.paperId);
                    setPracticeIndex(0);
                    setStudentAnswer("");
                    setEvaluation(null);
                    setEvaluations([]);
                  }}
                >
                  Start practice mode
                </button>
              )}
            </div>
          </section>

          {working && (
            <p className={styles.status} role="status">
              ResearchMate AI is preparing paper-specific questions and feedback…
            </p>
          )}
          {error && <p className={styles.error} role="alert">{error}</p>}

          {preparation && (
            <section className={styles.resultCard}>
              <h2>Question bank</h2>
              {(["Basic", "Technical", "Advanced", "Examiner-style"] as const).map(
                (category) => (
                  <section key={category}>
                    <h3>{category} Questions</h3>
                    {preparation.questions
                      .filter((item) => item.category === category)
                      .map((item, index) => (
                        <details className={styles.questionCard} key={`${category}-${index}`}>
                          <summary>{item.question}</summary>
                          <p><strong>Suggested answer:</strong> {item.suggestedAnswer}</p>
                          <p><strong>Simple explanation:</strong> {item.simpleExplanation}</p>
                          <p><strong>Paper section:</strong> {item.relevantSection}</p>
                        </details>
                      ))}
                  </section>
                )
              )}
            </section>
          )}

          {currentQuestion && (
            <section className={styles.workspaceCard} aria-live="polite">
              <p>
                Practice question {visiblePracticeIndex + 1} of {preparation?.questions.length}
                {" · "}{currentQuestion.category}
              </p>
              <h2>{currentQuestion.question}</h2>
              <label className={styles.field}>
                Your answer
                <textarea
                  value={visibleAnswer}
                  onChange={(event) => setStudentAnswer(event.target.value)}
                  maxLength={5000}
                  disabled={working || !!evaluation}
                />
              </label>
              {!visibleEvaluation && (
                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={submitAnswer}
                  disabled={!visibleAnswer.trim() || working}
                >
                  {working ? "Evaluating…" : "Submit answer"}
                </button>
              )}
              {visibleEvaluation && (
                <div className={styles.notice}>
                  <h3>Score: {visibleEvaluation.score} / 5</h3>
                  <p><strong>Feedback:</strong> {visibleEvaluation.feedback}</p>
                  <p><strong>Suggested improvement:</strong> {visibleEvaluation.improvement}</p>
                  <p><strong>Key points:</strong> {visibleEvaluation.keyPoints.join("; ")}</p>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={moveToNextQuestion}
                  >
                    {visiblePracticeIndex + 1 === preparation?.questions.length
                      ? "Finish practice"
                      : "Next question"}
                  </button>
                </div>
              )}
            </section>
          )}

          {preparation && visiblePracticeIndex >= preparation.questions.length && (
            <section className={styles.resultCard}>
              <h2>Practice performance summary</h2>
              {visibleEvaluations.length === 0 ? (
                <p>No answers were evaluated in this practice session.</p>
              ) : (
                <>
                  <p>
                    Average score:{" "}
                    {(
                      visibleEvaluations.reduce((total, item) => total + item.score, 0) /
                      visibleEvaluations.length
                    ).toFixed(1)} / 5 ({visibleEvaluations.length} evaluated answers)
                  </p>
                  <ul>
                    {visibleEvaluations.map((item, index) => (
                      <li key={`score-${index}`}>
                        Answer {index + 1}: {item.score}/5 — {item.feedback}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}
        </>
      )}
    </PaperToolLayout>
  );
}

export default function VivaPage() {
  return (
    <Suspense fallback={<p className={styles.status}>Loading viva preparation…</p>}>
      <VivaContent />
    </Suspense>
  );
}
