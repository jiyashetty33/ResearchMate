"use client";

import Link from "next/link";
import type { ResearchPaper } from "@/lib/papers";
import styles from "./ResearchPaperCard.module.css";

interface ResearchPaperCardProps {
  paper: ResearchPaper;
  onRename: (paper: ResearchPaper) => void;
  onDelete: (paperId: string) => void;
}

function paperHref(path: string, paperId: string) {
  return `${path}?paperId=${encodeURIComponent(paperId)}`;
}

export default function ResearchPaperCard({
  paper,
  onRename,
  onDelete,
}: ResearchPaperCardProps) {
  return (
    <article className={styles.card}>
      <h3 className={styles.title}>{paper.title}</h3>
      <p className={styles.filename}>{paper.fileName}</p>
      <p className={styles.meta}>
        Uploaded {new Date(paper.createdAt).toLocaleDateString()}
      </p>
      {paper.lastAnalyzedAt && (
        <p className={styles.meta}>
          Last analysed {new Date(paper.lastAnalyzedAt).toLocaleDateString()}
        </p>
      )}
      <div className={styles.actions}>
        <Link href={paperHref("/analysis", paper.id)}>Open analysis</Link>
        <Link href={paperHref("/chat", paper.id)}>Chat</Link>
        <button type="button" onClick={() => onRename(paper)}>Rename</button>
        <button type="button" onClick={() => onDelete(paper.id)}>Delete</button>
      </div>
    </article>
  );
}
