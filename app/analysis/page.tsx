"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { PageIntro } from "@/components/PageIntro";
import { PaperAnalysisCard } from "@/components/PaperAnalysisCard";
import { StatusBadge } from "@/components/StatusBadge";
import { paper } from "@/lib/mock-data";

const sections = [
  ["abstract", "Abstract"],
  ["problem", "Problem statement"],
  ["objectives", "Objectives"],
  ["methodology", "Methodology"],
  ["findings", "Key findings"],
  ["conclusion", "Conclusion"],
];

export default function AnalysisPage() {
  const [fileName, setFileName] = useState(paper.sampleFile);

  useEffect(() => {
    const savedFileName = window.sessionStorage.getItem("researchmate-paper-name");
    if (savedFileName) setFileName(savedFileName);
  }, []);

  return (
    <div className="page-container app-page">
      <PageIntro
        description="A guided, student-friendly overview of the research. This content is a sample and isn’t generated from your uploaded PDF."
        eyebrow="STEP 02 · PAPER OVERVIEW"
        title="Understand the paper, section by section."
        action={<StatusBadge tone="teal">SAMPLE ANALYSIS</StatusBadge>}
      />

      <section className="paper-heading-card">
        <div className="paper-heading-card__icon">
          <Icon name="file" />
        </div>
        <div className="paper-heading-card__content">
          <p className="eyebrow">RESEARCH PAPER</p>
          <h2>{paper.title}</h2>
          <p className="paper-authors">{paper.authors.join(" · ")}</p>
          <div className="paper-metadata">
            <span>{paper.journal}</span>
            <span>{paper.year}</span>
            <span>{paper.category}</span>
            <span className="paper-file-name">
              <Icon name="file-check" /> {fileName}
            </span>
          </div>
        </div>
        <ButtonLink className="paper-heading-card__action" href="/chat" variant="secondary">
          Ask about this paper <Icon name="message" />
        </ButtonLink>
      </section>

      <div className="analysis-layout">
        <aside className="analysis-sidebar">
          <p className="eyebrow">IN THIS OVERVIEW</p>
          <nav aria-label="Paper analysis sections">
            {sections.map(([id, label], index) => (
              <Link href={`#${id}`} key={id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {label}
              </Link>
            ))}
          </nav>
          <div className="analysis-sidebar__note">
            <Icon name="lightbulb" />
            <p>
              <strong>Reading tip</strong>
              Start with the problem and objective to understand why this work
              matters.
            </p>
          </div>
        </aside>

        <div className="analysis-sections">
          <div className="analysis-demo-notice">
            <Icon name="sparkles" />
            <span>
              <strong>Sample content:</strong> This analysis is a demonstration
              and is not extracted from the selected PDF.
            </span>
          </div>
          <div id="abstract">
            <PaperAnalysisCard number="01" title="Abstract">
              <p>{paper.abstract}</p>
            </PaperAnalysisCard>
          </div>
          <div id="problem">
            <PaperAnalysisCard number="02" title="Problem statement">
              <p>{paper.problem}</p>
            </PaperAnalysisCard>
          </div>
          <div id="objectives">
            <PaperAnalysisCard number="03" title="Research objectives">
              <ul className="analysis-list">
                {paper.objectives.map((objective) => (
                  <li key={objective}>
                    <span className="list-check"><Icon name="check" /></span>
                    {objective}
                  </li>
                ))}
              </ul>
            </PaperAnalysisCard>
          </div>
          <div id="methodology">
            <PaperAnalysisCard number="04" title="Methodology">
              <p>{paper.methodology}</p>
            </PaperAnalysisCard>
          </div>
          <div id="findings">
            <PaperAnalysisCard number="05" title="Key findings">
              <ul className="analysis-list">
                {paper.findings.map((finding) => (
                  <li key={finding}>
                    <span className="finding-dot" />
                    {finding}
                  </li>
                ))}
              </ul>
            </PaperAnalysisCard>
          </div>
          <div id="conclusion">
            <PaperAnalysisCard number="06" title="Conclusion">
              <p>{paper.conclusion}</p>
            </PaperAnalysisCard>
          </div>
          <div className="analysis-next-card">
            <span className="analysis-next-card__icon">
              <Icon name="message" />
            </span>
            <div>
              <strong>Want to explore something further?</strong>
              <p>Ask a question and continue learning about the sample paper.</p>
            </div>
            <ButtonLink href="/chat" variant="secondary">
              Go to Q&amp;A <Icon name="arrow-right" />
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
