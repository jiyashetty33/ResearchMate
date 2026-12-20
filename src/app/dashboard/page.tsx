
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import styles from "./dashboard.module.css";
import {
  getPapers,
  deletePaper,
  updatePaper,
  type ResearchPaper,
} from "@/lib/papers";

export default function DashboardPage() {
  const [papers, setPapers] = useState<ResearchPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPapers() {
    try {
      setLoading(true);
      setError("");
      const result = await getPapers();
      setPapers(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load papers.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(paperId: string) {
    const confirmed = window.confirm("Delete this research paper?");
    if (!confirmed) return;

    try {
      await deletePaper(paperId);
      setPapers((current) =>
        current.filter((paper) => paper.id !== paperId)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete paper.");
    }
  }

  async function handleEdit(paper: ResearchPaper) {
    const newTitle = window.prompt("Enter the new paper title:", paper.title);

    if (newTitle === null || !newTitle.trim()) return;

    try {
      await updatePaper(paper.id, { title: newTitle.trim() });

      setPapers((current) =>
        current.map((item) =>
          item.id === paper.id
            ? { ...item, title: newTitle.trim(), updatedAt: Date.now() }
            : item
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update paper.");
    }
  }

  useEffect(() => {
    loadPapers();
  }, []);

  return (
    <ProtectedRoute>
      <div className={styles.page}>
        <Navbar activeHref="/dashboard" />

        <main className={styles.container}>
          <header className={styles.header}>
            <div>
              <h1 className={styles.heading}>Student Dashboard</h1>
              <p className={styles.subtitle}>
                Welcome to ResearchMate AI. Explore and understand research
                papers more easily.
              </p>
            </div>

            <Link href="/upload" className={styles.uploadButton}>
              + Upload Research Paper
            </Link>
          </header>

          <section className={styles.stats}>
            <article className={styles.statCard}>
              <p className={styles.statLabel}>Total Research Papers</p>
              <h2 className={styles.statValue}>{papers.length}</h2>
              <p className={styles.statNote}>Your saved papers</p>
            </article>

            <article className={styles.statCard}>
              <p className={styles.statLabel}>Papers Analysed</p>
              <h2 className={styles.statValue}>0</h2>
              <p className={styles.statNote}>Analysis tracking coming soon</p>
            </article>

            <article className={styles.statCard}>
              <p className={styles.statLabel}>Questions Asked</p>
              <h2 className={styles.statValue}>00</h2>
              <p className={styles.statNote}>Start asking questions</p>
            </article>
          </section>

          <section>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Recent Research Papers</h2>
              <Link href="/upload" className={styles.viewAll}>
                Add new paper →
              </Link>
            </div>

            {loading && <p>Loading your research papers...</p>}

            {error && (
              <div>
                <p role="alert">{error}</p>
                <button onClick={loadPapers}>Try again</button>
              </div>
            )}

            {!loading && !error && papers.length === 0 && (
              <p>
                No research papers saved yet. Upload your first paper to get
                started!
              </p>
            )}

            {!loading && !error && papers.length > 0 && (
              <div className={styles.paperGrid}>
                {papers.map((paper) => (
                  <article className={styles.paperCard} key={paper.id}>
                    <h3 className={styles.paperTitle}>{paper.title}</h3>

                    <p className={styles.paperDescription}>
                      {paper.fileName}
                    </p>

                    <p className={styles.paperMeta}>
                      Saved on{" "}
                      {new Date(paper.createdAt).toLocaleDateString()}
                    </p>

                    <p className={styles.statNote}>Saved in Firebase</p>

                    <div>
                      <Link href="/analysis" className={styles.paperLink}>
                        View Analysis →
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleEdit(paper)}
                        style={{ marginLeft: "16px" }}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(paper.id)}
                        style={{ marginLeft: "16px" }}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </ProtectedRoute>
  );
}
