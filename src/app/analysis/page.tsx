
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar/Navbar";
import PaperAnalysisCard from "@/components/PaperAnalysisCard/PaperAnalysisCard";
import ProtectedRoute from "@/components/ProtectedRoute";
import { authenticatedFetch } from "@/lib/api-client";
import { getPaper, updatePaper } from "@/lib/papers";
import {
  getPaperContent,
  savePaperAnalysis,
} from "@/lib/paper-content";
import { useAuth } from "@/context/AuthContext";
import {
  isResearchAnalysis,
  type ResearchAnalysis,
} from "@/lib/research-types";
import styles from "./analysis.module.css";

type PageState =
  | { status: "loading" }
  | {
      status: "ready";
      paperId: string;
      userId: string;
      fileName: string;
      truncated: boolean;
      analysis: ResearchAnalysis;
    }
  | { status: "missing"; message: string }
  | { status: "error"; message: string };

function AnalysisContent() {
  const [state, setState] = useState<PageState>({ status: "loading" });
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const requestedPaperId = searchParams.get("paperId");

  useEffect(() => {
    if (!user) return;
    const userId = user.uid;
    let cancelled = false;

    async function loadAnalysis() {
      await Promise.resolve();
      const paperId = requestedPaperId;
      if (!paperId) {
        setState({
          status: "missing",
          message: "Choose a saved paper from your dashboard to view its analysis.",
        });
        return;
      }

      try {
        const [paper, stored] = await Promise.all([
          getPaper(paperId),
          getPaperContent(userId, paperId),
        ]);

        if (!paper) {
          setState({
            status: "missing",
            message: "This paper is no longer in your library.",
          });
          return;
        }

        if (!stored?.text) {
          setState({
            status: "missing",
            message:
              "The PDF text is not available in this browser. Upload the paper again to generate or revisit its analysis.",
          });
          return;
        }

        let analysis = stored.analysis;
        if (!analysis) {
          const response = await authenticatedFetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ documentText: stored.text }),
          });
          const result: unknown = await response.json();

          if (!response.ok) {
            const message =
              result && typeof result === "object" && "error" in result
                ? result.error
                : undefined;
            const invalidFields =
              result &&
              typeof result === "object" &&
              "invalidFields" in result &&
              Array.isArray(result.invalidFields)
                ? result.invalidFields.filter(
                    (field): field is string => typeof field === "string"
                  )
                : [];
            throw new Error(
              invalidFields.length > 0
                ? `The AI response was incomplete for: ${invalidFields.join(", ")}. Please retry.`
                : typeof message === "string"
                ? message
                : "Unable to analyze this paper."
            );
          }

          if (!result || typeof result !== "object" || !("analysis" in result)) {
            throw new Error("The analysis service returned no analysis.");
          }

          if (!isResearchAnalysis(result.analysis)) {
            throw new Error("The analysis service returned invalid analysis data.");
          }

          analysis = result.analysis;
          await savePaperAnalysis(userId, paperId, analysis);
          await updatePaper(paperId, { lastAnalyzedAt: Date.now() });
        }

        if (!cancelled) {
          setState({
            status: "ready",
            paperId,
            userId,
            fileName: paper.fileName,
            truncated: stored.truncated ?? false,
            analysis,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Unable to load the paper analysis.",
          });
        }
      }
    }

    void loadAnalysis();
    return () => {
      cancelled = true;
    };
  }, [requestedPaperId, user]);

  const readyState =
    state.status === "ready" &&
    state.paperId === requestedPaperId &&
    state.userId === user?.uid;

  return (
    <ProtectedRoute>
      <div className={styles.page}>
        <Navbar activeHref="/analysis" />

        <main className={styles.container}>
          <h1 className={styles.heading}>Research Paper Analysis</h1>

          <p className={styles.subtitle}>
            Understand the important concepts and key information
            from your research paper.
          </p>

          {(state.status === "loading" ||
            (state.status === "ready" && !readyState)) && (
            <p role="status" className={styles.status}>
              ResearchMate AI is analysing the uploaded paper…
            </p>
          )}

          {state.status === "missing" && (
            <div className={styles.message} role="status">
              <p>{state.message}</p>
              <Link href="/upload" className={styles.button}>
                Upload paper again
              </Link>
            </div>
          )}

          {state.status === "error" && (
            <p className={styles.error} role="alert">
              {state.message}
            </p>
          )}

          {readyState && state.status === "ready" && (
            <>
              <section className={styles.paperInfo}>
                <p className={styles.paperLabel}>Selected Research Paper</p>
                <p className={styles.paperName}>{state.fileName}</p>
              </section>

              {state.truncated && (
                <p className={styles.status} role="status">
                  Only the first portion of this long paper was extracted. Some
                  later sections may not be represented in the analysis.
                </p>
              )}

              <PaperAnalysisCard analysis={state.analysis} />

              <div className={styles.actions}>
                <Link href="/dashboard" className={styles.button}>
                  ← Dashboard
                </Link>
                <Link
                  href={`/chat?paperId=${encodeURIComponent(state.paperId)}`}
                  className={`${styles.button} ${styles.secondaryButton}`}
                >
                  Ask AI Questions →
                </Link>
              </div>
            </>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={<p role="status">Loading paper analysis…</p>}>
      <AnalysisContent />
    </Suspense>
  );
}
