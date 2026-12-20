"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import ResearchPaperCard from "@/components/ResearchPaperCard";
import styles from "./dashboard.module.css";
import { useUserPapers } from "@/hooks/useUserPapers";

function paperHref(path: string, paperId: string) {
  return `${path}?paperId=${encodeURIComponent(paperId)}`;
}

export default function DashboardPage() {
  const { papers, loading, error, loadPapers, renamePaper, removePaper } =
    useUserPapers();

  const recentPapers = [...papers]
    .sort((left, right) => right.createdAt - left.createdAt)
    .slice(0, 4);
  const analysedPapers = papers
    .filter((paper) => paper.lastAnalyzedAt)
    .sort((left, right) => (right.lastAnalyzedAt ?? 0) - (left.lastAnalyzedAt ?? 0))
    .slice(0, 4);
  const latestPaper = recentPapers[0];
  const activity = papers
    .flatMap((paper) => [
      { id: `${paper.id}-upload`, label: "Uploaded", at: paper.createdAt, paper },
      ...(paper.lastAnalyzedAt
        ? [{ id: `${paper.id}-analysis`, label: "Analysed", at: paper.lastAnalyzedAt, paper }]
        : []),
    ])
    .sort((left, right) => right.at - left.at)
    .slice(0, 5);

  return (
    <ProtectedRoute>
      <div className={styles.page}>
        <Navbar activeHref="/dashboard" />

        <main className={styles.container}>
          <header className={styles.header}>
            <div>
              <h1 className={styles.heading}>Student Dashboard</h1>
              <p className={styles.subtitle}>
                Your research papers and learning activity, all in one place.
              </p>
            </div>
            <div className={styles.quickActions}>
              {latestPaper && (
                <Link
                  href={paperHref("/chat", latestPaper.id)}
                  className={styles.secondaryButton}
                >
                  Continue AI Chat
                </Link>
              )}
              <Link href="/upload" className={styles.uploadButton}>
                + Upload Research Paper
              </Link>
            </div>
          </header>

          <section className={styles.stats} aria-label="Research overview">
            <article className={styles.statCard}>
              <p className={styles.statLabel}>Total Research Papers</p>
              <h2 className={styles.statValue}>{papers.length}</h2>
              <p className={styles.statNote}>Saved to your account</p>
            </article>
            <article className={styles.statCard}>
              <p className={styles.statLabel}>Papers Analysed</p>
              <h2 className={styles.statValue}>
                {papers.filter((paper) => paper.lastAnalyzedAt).length}
              </h2>
              <p className={styles.statNote}>AI analysis completed</p>
            </article>
            <article className={styles.statCard}>
              <p className={styles.statLabel}>Recently Uploaded</p>
              <h2 className={styles.statValue}>{recentPapers.length}</h2>
              <p className={styles.statNote}>Most recent papers shown below</p>
            </article>
          </section>

          {error && (
            <div className={styles.error} role="alert">
              <p>{error}</p>
              <button type="button" onClick={loadPapers}>Try again</button>
            </div>
          )}

          <div className={styles.contentGrid}>
            <section>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Recently Uploaded</h2>
                <div className={styles.quickActions}>
                  <Link href="/library" className={styles.viewAll}>View all papers →</Link>
                  <Link href="/upload" className={styles.viewAll}>Add paper →</Link>
                </div>
              </div>
              {loading && <p role="status">Loading your research papers…</p>}
              {!loading && !error && papers.length === 0 && (
                <div className={styles.emptyState}>
                  <p>No papers saved yet. Upload a PDF to get started.</p>
                  <Link href="/upload" className={styles.paperLink}>Upload your first paper →</Link>
                </div>
              )}
              {!loading && recentPapers.length > 0 && (
                <div className={styles.paperGrid}>
                  {recentPapers.map((paper) => (
                    <ResearchPaperCard
                      key={paper.id}
                      paper={paper}
                      onRename={renamePaper}
                      onDelete={removePaper}
                    />
                  ))}
                </div>
              )}
            </section>

            <aside className={styles.sideColumn}>
              <section className={styles.sideCard}>
                <h2 className={styles.sectionTitle}>Recently Analysed</h2>
                {analysedPapers.length === 0 ? (
                  <p className={styles.paperMeta}>Your completed analyses will appear here.</p>
                ) : (
                  <ul className={styles.activityList}>
                    {analysedPapers.map((paper) => (
                      <li key={paper.id}>
                        <Link href={paperHref("/analysis", paper.id)}>
                          {paper.title}
                        </Link>
                        <span>
                          {new Date(paper.lastAnalyzedAt!).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className={styles.sideCard}>
                <h2 className={styles.sectionTitle}>Research Activity</h2>
                {activity.length === 0 ? (
                  <p className={styles.paperMeta}>Upload a paper to begin your activity.</p>
                ) : (
                  <ul className={styles.activityList}>
                    {activity.map((item) => (
                      <li key={item.id}>
                        <span><strong>{item.label}</strong> {item.paper.title}</span>
                        <time dateTime={new Date(item.at).toISOString()}>
                          {new Date(item.at).toLocaleDateString()}
                        </time>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </aside>
          </div>

          <section className={styles.continueLearning}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Continue Learning</h2>
            </div>
            <div className={styles.learningGrid}>
              <Link
                href={latestPaper ? paperHref("/learning", latestPaper.id) : "/learning"}
                className={styles.learningCard}
              >
                <strong>Study Guide & Notes</strong>
                <span>Generate learning resources from a paper</span>
              </Link>
              <Link
                href={latestPaper ? paperHref("/presentation", latestPaper.id) : "/presentation"}
                className={styles.learningCard}
              >
                <strong>Presentation Generator</strong>
                <span>Create concise slides for your project</span>
              </Link>
              <Link
                href={latestPaper ? paperHref("/literature", latestPaper.id) : "/literature"}
                className={styles.learningCard}
              >
                <strong>Literature Survey</strong>
                <span>Compare related work and identify gaps</span>
              </Link>
              <Link
                href={latestPaper ? paperHref("/viva", latestPaper.id) : "/viva"}
                className={styles.learningCard}
              >
                <strong>Viva Preparation</strong>
                <span>Practice questions grounded in your paper</span>
              </Link>
            </div>
          </section>
        </main>
      </div>
    </ProtectedRoute>
  );
}
