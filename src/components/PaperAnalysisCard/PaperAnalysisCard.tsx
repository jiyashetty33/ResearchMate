import type { ReactNode } from "react";
import type { ResearchAnalysis } from "@/lib/research-types";
import styles from "./PaperAnalysisCard.module.css";

export interface PaperAnalysisCardProps {
  analysis: ResearchAnalysis;
  className?: string;
}

interface SectionProps {
  title: string;
  content: ReactNode | ReactNode[];
}

function Section({ title, content }: SectionProps) {
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      {Array.isArray(content) ? (
        <ul className={styles.list}>
          {content.map((item, index) => (
            <li key={`${title}-${index}`}>{item}</li>
          ))}
        </ul>
      ) : (
        <p className={styles.text}>{content}</p>
      )}
    </section>
  );
}

export default function PaperAnalysisCard({
  analysis,
  className = "",
}: PaperAnalysisCardProps) {
  const sections: Array<[string, ReactNode | ReactNode[]]> = [
    ["Abstract", analysis.abstract],
    ["Introduction", analysis.introduction],
    ["Problem Statement", analysis.problemStatement],
    ["Research Objectives", analysis.researchObjectives],
    ["Existing System", analysis.existingSystem],
    ["Proposed System", analysis.proposedSystem],
    ["Methodology", analysis.methodology],
    ["Technologies Used", analysis.technologiesUsed],
    ["System Architecture", analysis.systemArchitecture],
    ["Experimental Setup", analysis.experimentalSetup],
    ["Results and Findings", analysis.resultsAndFindings],
    ["Advantages", analysis.advantages],
    ["Limitations", analysis.limitations],
    ["Research Gap", analysis.researchGap],
    ["Future Scope", analysis.futureScope],
    ["Conclusion", analysis.conclusion],
  ];

  return (
    <article className={`${styles.card}${className ? ` ${className}` : ""}`}>
      <header className={styles.header}>
        <h2 className={styles.title}>{analysis.paperTitle}</h2>
      </header>

      <div className={styles.content}>
        {sections.map(([title, content]) => (
          <Section key={title} title={title} content={content} />
        ))}
      </div>
    </article>
  );
}
