"use client";

import Link from "next/link";
import PaperToolLayout from "@/components/PaperToolLayout";
import ResearchPaperCard from "@/components/ResearchPaperCard";
import { useUserPapers } from "@/hooks/useUserPapers";
import toolStyles from "@/components/PaperToolLayout.module.css";
import styles from "@/app/dashboard/dashboard.module.css";

export default function LibraryPage() {
  const { papers, loading, error, loadPapers, renamePaper, removePaper } =
    useUserPapers();
  const orderedPapers = [...papers].sort(
    (left, right) => right.createdAt - left.createdAt
  );

  return (
    <PaperToolLayout
      title="My Research Papers"
      description="Open, rename, or delete papers saved to your account."
      activeHref="/library"
    >
      <div className={toolStyles.toolbar}>
        <Link href="/upload" className={toolStyles.primaryButton}>
          Upload a research paper
        </Link>
      </div>

      {loading && (
        <p className={toolStyles.status} role="status">
          Loading your saved papers…
        </p>
      )}
      {error && (
        <div className={styles.error} role="alert">
          <p>{error}</p>
          <button type="button" onClick={loadPapers}>Try again</button>
        </div>
      )}
      {!loading && !error && orderedPapers.length === 0 && (
        <div className={styles.emptyState}>
          <p>No papers saved yet. Upload a PDF to get started.</p>
          <Link href="/upload" className={toolStyles.primaryButton}>
            Upload your first paper
          </Link>
        </div>
      )}
      {!loading && orderedPapers.length > 0 && (
        <div className={styles.paperGrid}>
          {orderedPapers.map((paper) => (
            <ResearchPaperCard
              key={paper.id}
              paper={paper}
              onRename={renamePaper}
              onDelete={removePaper}
            />
          ))}
        </div>
      )}
    </PaperToolLayout>
  );
}
