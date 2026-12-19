import type { ReactNode } from "react";
import styles from "./PaperAnalysisCard.module.css";

export interface PaperAnalysisCardProps {
  title: ReactNode;
  abstract: ReactNode;
  problemStatement: ReactNode;
  objectives: ReactNode[];
  methodology: ReactNode;
  keyFindings: ReactNode[];
  conclusion: ReactNode;
  className?: string;
}

interface SectionProps {
  title: string;
  children: ReactNode;
  list?: boolean;
}

function Section({ title, children, list = false }: SectionProps) {
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      {list ? <ul className={styles.list}>{children}</ul> : <div>{children}</div>}
    </section>
  );
}

export default function PaperAnalysisCard({
  title,
  abstract,
  problemStatement,
  objectives,
  methodology,
  keyFindings,
  conclusion,
  className = "",
}: PaperAnalysisCardProps) {
  return (
    <article className={`${styles.card}${className ? ` ${className}` : ""}`}>
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
      </header>

      <div className={styles.content}>
        <Section title="Abstract">{abstract}</Section>
        <Section title="Problem Statement">{problemStatement}</Section>
        <Section title="Objectives" list>
          {objectives.map((objective, index) => (
            <li key={index}>{objective}</li>
          ))}
        </Section>
        <Section title="Methodology">{methodology}</Section>
        <Section title="Key Findings" list>
          {keyFindings.map((finding, index) => (
            <li key={index}>{finding}</li>
          ))}
        </Section>
        <Section title="Conclusion">{conclusion}</Section>
      </div>
    </article>
  );
}
