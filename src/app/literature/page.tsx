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
  isExternalLiteratureSource,
  isLiteratureSurvey,
  type LiteratureSurveyResult,
} from "@/lib/research-types";
import styles from "@/components/PaperToolLayout.module.css";

function isLiteratureResult(value: unknown): value is LiteratureSurveyResult {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;

  return (
    isLiteratureSurvey(record.survey) &&
    Array.isArray(record.sources) &&
    record.sources.every(isExternalLiteratureSource)
  );
}

function LiteratureContent() {
  const workspace = usePaperWorkspace();
  const [generated, setGenerated] = useState<{
    paperId: string;
    result: LiteratureSurveyResult;
  } | null>(null);
  const [working, setWorking] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const readyWorkspace = workspace.status === "ready" ? workspace : null;
  const cachedResult = readyWorkspace?.content.resources?.literature;
  const result =
    readyWorkspace && generated?.paperId === readyWorkspace.paperId
      ? generated.result
      : isLiteratureResult(cachedResult)
        ? cachedResult
        : null;

  async function generate() {
    if (!readyWorkspace || working) return;
    setWorking(true);
    setError("");

    try {
      const response = await authenticatedFetch("/api/literature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentText: readyWorkspace.content.text,
          topic: readyWorkspace.paper.title,
        }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data
            ? data.error
            : undefined;
        throw new Error(
          typeof message === "string" ? message : "Literature survey generation failed."
        );
      }

      if (!isLiteratureResult(data)) {
        throw new Error("The literature service returned invalid survey data.");
      }

      setGenerated({ paperId: readyWorkspace.paperId, result: data });
      try {
        await savePaperResource(
          readyWorkspace.userId,
          readyWorkspace.paperId,
          "literature",
          data
        );
      } catch {
        setError(
          "The survey was generated but could not be saved in this browser. Export it now to keep a copy."
        );
      }
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Literature survey generation failed."
      );
    } finally {
      setWorking(false);
    }
  }

  async function exportSurvey() {
    if (!result || exporting) return;
    setExporting(true);
    setError("");

    try {
      await downloadAuthenticatedFile(
        "/api/export/literature",
        result,
        "researchmate-literature-survey.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
    } catch (exportError) {
      setError(
        exportError instanceof Error
          ? exportError.message
          : "Document export failed."
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <PaperToolLayout
      title="AI Literature Survey Generator"
      description="Compare your paper with real, externally indexed research and identify evidence-based gaps."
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
            <p className={styles.notice}>
              Bibliographic metadata for external research is retrieved from
              OpenAlex. AI-generated comparisons are limited to the uploaded
              paper and indexed abstracts; missing details are identified.
            </p>
            <div className={styles.toolbar}>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={generate}
                disabled={working}
              >
                {working ? "Researching sources…" : result ? "Regenerate survey" : "Generate literature survey"}
              </button>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={exportSurvey}
                disabled={!result || exporting}
              >
                {exporting ? "Preparing DOCX…" : "Export as DOCX"}
              </button>
            </div>
          </section>

          {working && (
            <p className={styles.status} role="status">
              Looking up indexed papers and comparing available source evidence…
            </p>
          )}
          {error && <p className={styles.error} role="alert">{error}</p>}

          {result && (
            <>
              <section className={styles.resultCard}>
                <h2>Uploaded paper: source-based details</h2>
                <p><strong>Topic:</strong> {result.survey.topic}</p>
                <p><strong>Title:</strong> {result.survey.uploadedPaper.title}</p>
                <p><strong>Authors:</strong> {result.survey.uploadedPaper.authors.join(", ") || "Not stated in the uploaded paper."}</p>
                <p><strong>Publication year:</strong> {result.survey.uploadedPaper.publicationYear}</p>
                <p><strong>Research problem:</strong> {result.survey.uploadedPaper.researchProblem}</p>
                <p><strong>Methodology:</strong> {result.survey.uploadedPaper.methodology}</p>
                <p><strong>Technologies:</strong> {result.survey.uploadedPaper.technologiesUsed.join(", ") || "Not stated in the uploaded paper."}</p>
                <p><strong>Major findings:</strong> {result.survey.uploadedPaper.majorFindings}</p>
                <p><strong>Limitations:</strong> {result.survey.uploadedPaper.limitations}</p>
                <p><strong>Research gap:</strong> {result.survey.uploadedPaper.researchGap}</p>
              </section>

              <section className={styles.resultCard}>
                <h2>Comparative literature survey</h2>
                <div className={styles.comparisonWrap}>
                  <table className={styles.comparisonTable}>
                    <thead>
                      <tr>
                        <th>Verified paper</th>
                        <th>Research problem & methodology</th>
                        <th>Technologies & findings</th>
                        <th>Limitations & gap</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{result.survey.uploadedPaper.title}<br />
                          {result.survey.uploadedPaper.authors.join(", ") || "Authors not stated"}<br />
                          {result.survey.uploadedPaper.publicationYear}
                        </td>
                        <td>{result.survey.uploadedPaper.researchProblem}<br /><br />
                          {result.survey.uploadedPaper.methodology}
                        </td>
                        <td>{result.survey.uploadedPaper.technologiesUsed.join(", ") || "Not stated"}<br /><br />
                          {result.survey.uploadedPaper.majorFindings}
                        </td>
                        <td>{result.survey.uploadedPaper.limitations}<br /><br />
                          {result.survey.uploadedPaper.researchGap}
                        </td>
                      </tr>
                      {result.sources.map((source) => {
                        const notes = result.survey.externalStudies.find(
                          (study) => study.sourceId === source.sourceId
                        );

                        return (
                          <tr key={source.sourceId}>
                            <td>
                              {source.url ? (
                                <a href={source.url} target="_blank" rel="noopener noreferrer">
                                  {source.title}
                                </a>
                              ) : source.title}
                              <br />
                              {source.authors.join(", ") || "Authors not indexed"}
                              <br />
                              {source.publicationYear ?? "Year not indexed"}
                            </td>
                            <td>
                              {notes?.researchProblem ?? "Not available in the indexed abstract."}
                              <br /><br />
                              {notes?.methodology ?? "Not available in the indexed abstract."}
                            </td>
                            <td>
                              {notes?.technologiesUsed.join(", ") ?? "Not available in the indexed abstract."}
                              <br /><br />
                              {notes?.majorFindings ?? "Not available in the indexed abstract."}
                            </td>
                            <td>
                              {notes?.limitations ?? "Not available in the indexed abstract."}
                              <br /><br />
                              {notes?.researchGap ?? "Not available in the indexed abstract."}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {[
                {
                  heading: "Existing research approaches",
                  items: result.survey.existingResearchApproaches,
                },
                {
                  heading: "Common limitations",
                  items: result.survey.commonLimitations,
                },
                {
                  heading: "Identified research gaps",
                  items: result.survey.identifiedResearchGaps,
                },
                {
                  heading: "Potential future directions",
                  items: result.survey.futureResearchDirections,
                },
              ].map(({ heading, items }) => (
                <section className={styles.resultCard} key={heading}>
                  <h2>{heading}</h2>
                  <ul>
                    {items.map((item, index) => (
                      <li key={`${heading}-${index}`}>{item}</li>
                    ))}
                  </ul>
                </section>
              ))}

              <section className={styles.resultCard}>
                <h2>Externally verified sources</h2>
                {result.sources.length === 0 ? (
                  <p>No matching external records were returned by OpenAlex.</p>
                ) : (
                  <ul>
                    {result.sources.map((source) => (
                      <li key={source.sourceId}>
                        {source.url ? (
                          <a href={source.url} target="_blank" rel="noopener noreferrer">
                            {source.title}
                          </a>
                        ) : source.title}
                        {" — "}{source.authors.join(", ") || "Authors not indexed"}
                        {" ("}{source.publicationYear ?? "Year not indexed"}{")"}
                        {source.abstract
                          ? <p>{source.abstract.slice(0, 500)}{source.abstract.length > 500 ? "…" : ""}</p>
                          : <p>Abstract not available in OpenAlex.</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </>
      )}
    </PaperToolLayout>
  );
}

export default function LiteraturePage() {
  return (
    <Suspense fallback={<p className={styles.status}>Loading literature survey tool…</p>}>
      <LiteratureContent />
    </Suspense>
  );
}
