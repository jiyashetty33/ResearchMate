"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import PaperToolLayout from "@/components/PaperToolLayout";
import { usePaperWorkspace } from "@/hooks/usePaperWorkspace";
import {
  authenticatedFetch,
  downloadAuthenticatedFile,
} from "@/lib/api-client";
import { savePaperResource } from "@/lib/paper-content";
import {
  isPresentationDeck,
  type PresentationDeck,
} from "@/lib/research-types";
import styles from "@/components/PaperToolLayout.module.css";

function PresentationContent() {
  const workspace = usePaperWorkspace();
  const [generated, setGenerated] = useState<{
    paperId: string;
    deck: PresentationDeck;
  } | null>(null);
  const [generating, setGenerating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const readyWorkspace = workspace.status === "ready" ? workspace : null;
  const cachedDeck = readyWorkspace?.content.resources?.presentation;
  const deck =
    generated && readyWorkspace && generated.paperId === readyWorkspace.paperId
      ? generated.deck
      : isPresentationDeck(cachedDeck)
        ? cachedDeck
        : null;

  async function generate() {
    if (!readyWorkspace || generating) return;
    setGenerating(true);
    setError("");

    try {
      const response = await authenticatedFetch("/api/presentation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentText: readyWorkspace.content.text }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          result && typeof result === "object" && "error" in result
            ? result.error
            : undefined;
        throw new Error(
          typeof message === "string" ? message : "Presentation generation failed."
        );
      }

      if (
        !result ||
        typeof result !== "object" ||
        !("deck" in result) ||
        !isPresentationDeck(result.deck)
      ) {
        throw new Error("The AI returned an invalid presentation.");
      }

      setGenerated({ paperId: readyWorkspace.paperId, deck: result.deck });
      try {
        await savePaperResource(
          readyWorkspace.userId,
          readyWorkspace.paperId,
          "presentation",
          result.deck
        );
      } catch {
        setError(
          "The presentation was generated but could not be saved in this browser. Download it now to keep a copy."
        );
      }
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Presentation generation failed."
      );
    } finally {
      setGenerating(false);
    }
  }

  async function exportDeck() {
    if (!deck || exporting) return;
    setExporting(true);
    setError("");

    try {
      await downloadAuthenticatedFile(
        "/api/export/presentation",
        { deck },
        "researchmate-presentation.pptx",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation"
      );
    } catch (exportError) {
      setError(
        exportError instanceof Error
          ? exportError.message
          : "PowerPoint export failed."
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <PaperToolLayout
      title="AI Presentation Generator"
      description="Create an editable academic slide deck from the selected paper."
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
                onClick={generate}
                disabled={generating}
              >
                {generating ? "Generating slides…" : deck ? "Regenerate slides" : "Generate presentation"}
              </button>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={exportDeck}
                disabled={!deck || exporting}
              >
                {exporting ? "Preparing PPTX…" : "Download editable PPTX"}
              </button>
              <Link
                className={styles.secondaryButton}
                href={`/analysis?paperId=${encodeURIComponent(readyWorkspace.paperId)}`}
              >
                View analysis
              </Link>
            </div>
            <p className={styles.notice}>
              Slide content and references are grounded in the uploaded paper.
              The downloaded PowerPoint can be edited in presentation software.
            </p>
          </section>

          {generating && (
            <p className={styles.status} role="status">
              ResearchMate AI is preparing 14 concise academic slides…
            </p>
          )}
          {error && <p className={styles.error} role="alert">{error}</p>}

          {deck && (
            <section aria-label="Presentation preview">
              <h2>{deck.title}</h2>
              <div className={styles.slideGrid}>
                {deck.slides.map((slide, index) => (
                  <article className={styles.slideCard} key={`${index}-${slide.title}`}>
                    <h3>{index + 1}. {slide.title}</h3>
                    <ul>
                      {slide.bullets.map((bullet, bulletIndex) => (
                        <li key={`${index}-${bulletIndex}`}>{bullet}</li>
                      ))}
                    </ul>
                    {slide.diagram && (
                      <p>
                        <strong>{slide.diagram.caption}:</strong>{" "}
                        {slide.diagram.nodes.join(" → ")}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </PaperToolLayout>
  );
}

export default function PresentationPage() {
  return (
    <Suspense fallback={<p className={styles.status}>Loading presentation tool…</p>}>
      <PresentationContent />
    </Suspense>
  );
}
