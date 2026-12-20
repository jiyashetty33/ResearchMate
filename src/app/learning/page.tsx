"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import PaperToolLayout from "@/components/PaperToolLayout";
import { usePaperWorkspace } from "@/hooks/usePaperWorkspace";
import { authenticatedFetch } from "@/lib/api-client";
import { savePaperResource } from "@/lib/paper-content";
import type { LearningFeature } from "@/lib/research-types";
import styles from "@/components/PaperToolLayout.module.css";

const FEATURES: Array<{ id: LearningFeature; label: string; description: string }> = [
  { id: "beginner", label: "Explain Like I’m a Beginner", description: "Understand the paper in plain language." },
  { id: "terms", label: "Explain Technical Terms", description: "Build a glossary from terms used in this paper." },
  { id: "notes", label: "Important Notes", description: "Create organized exam-ready notes." },
  { id: "mcqs", label: "Generate MCQs", description: "Practise with multiple-choice questions and answers." },
  { id: "short-answers", label: "Short-answer Questions", description: "Review concise questions and suggested answers." },
  { id: "long-answers", label: "Long-answer Questions", description: "Prepare structured answer outlines." },
  { id: "summary", label: "Paper Summary", description: "Review the paper’s purpose, methods, results and conclusion." },
  { id: "study-guide", label: "Study Guide", description: "Follow a guided review of the paper." },
];

function LearningContent() {
  const workspace = usePaperWorkspace();
  const [selectedFeature, setSelectedFeature] = useState<LearningFeature>("beginner");
  const [generated, setGenerated] = useState<Record<string, string>>({});
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  const readyWorkspace = workspace.status === "ready" ? workspace : null;
  const resourceKey = readyWorkspace
    ? `${readyWorkspace.paperId}:learning:${selectedFeature}`
    : `loading:learning:${selectedFeature}`;
  const cachedMaterial =
    readyWorkspace?.content.resources?.[`learning:${selectedFeature}`];
  const material =
    generated[resourceKey] ??
    (typeof cachedMaterial === "string" ? cachedMaterial : "");
  const selectedDetails = FEATURES.find((feature) => feature.id === selectedFeature);

  async function generate() {
    if (!readyWorkspace || working) return;
    setWorking(true);
    setError("");

    try {
      const response = await authenticatedFetch("/api/learning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentText: readyWorkspace.content.text,
          feature: selectedFeature,
        }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data
            ? data.error
            : undefined;
        throw new Error(
          typeof message === "string" ? message : "Learning material generation failed."
        );
      }

      if (
        !data ||
        typeof data !== "object" ||
        !("content" in data) ||
        typeof data.content !== "string" ||
        !data.content.trim()
      ) {
        throw new Error("The AI returned no learning material.");
      }

      const content = data.content;
      setGenerated((current) => ({ ...current, [resourceKey]: content }));
      try {
        await savePaperResource(
          readyWorkspace.userId,
          readyWorkspace.paperId,
          `learning:${selectedFeature}`,
          content
        );
      } catch {
        setError(
          "The material was generated but could not be saved in this browser."
        );
      }
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Learning material generation failed."
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <PaperToolLayout
      title="Research Learning Assistant"
      description="Generate study resources using the selected paper as the only source."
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
              <Link
                className={styles.secondaryButton}
                href={`/presentation?paperId=${encodeURIComponent(readyWorkspace.paperId)}`}
              >
                Presentation
              </Link>
              <Link
                className={styles.secondaryButton}
                href={`/literature?paperId=${encodeURIComponent(readyWorkspace.paperId)}`}
              >
                Literature survey
              </Link>
              <Link
                className={styles.secondaryButton}
                href={`/viva?paperId=${encodeURIComponent(readyWorkspace.paperId)}`}
              >
                Viva preparation
              </Link>
            </div>
          </section>

          <div className={styles.toolbar} role="group" aria-label="Learning feature">
            {FEATURES.map((feature) => (
              <button
                type="button"
                key={feature.id}
                className={
                  selectedFeature === feature.id
                    ? styles.primaryButton
                    : styles.secondaryButton
                }
                aria-pressed={selectedFeature === feature.id}
                onClick={() => {
                  setSelectedFeature(feature.id);
                  setError("");
                }}
              >
                {feature.label}
              </button>
            ))}
          </div>

          <section className={styles.workspaceCard}>
            <h2>{selectedDetails?.label}</h2>
            <p>{selectedDetails?.description}</p>
            <div className={styles.toolbar}>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={generate}
                disabled={working}
              >
                {working
                  ? "Generating material…"
                  : material
                    ? "Regenerate"
                    : "Generate"}
              </button>
            </div>
          </section>

          {working && (
            <p className={styles.status} role="status">
              ResearchMate AI is preparing a source-grounded study resource…
            </p>
          )}
          {error && <p className={styles.error} role="alert">{error}</p>}
          {material && (
            <article className={styles.resultCard}>
              <h2>{selectedDetails?.label}</h2>
              <pre className={styles.material}>{material}</pre>
            </article>
          )}
        </>
      )}
    </PaperToolLayout>
  );
}

export default function LearningPage() {
  return (
    <Suspense fallback={<p className={styles.status}>Loading learning assistant…</p>}>
      <LearningContent />
    </Suspense>
  );
}
