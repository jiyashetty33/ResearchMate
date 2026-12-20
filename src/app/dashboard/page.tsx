
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import styles from "./dashboard.module.css";

const papers = [
  {
    id: 1,
    title: "Artificial Intelligence in Healthcare",
    description:
      "Explores how AI techniques improve medical diagnosis, patient monitoring, and healthcare decision-making.",
    authors: "Research Team",
    year: 2025,
    status: "Analysis available",
  },
  {
    id: 2,
    title: "Machine Learning for Smart Agriculture",
    description:
      "Studies machine learning techniques for crop monitoring, disease detection, and agricultural productivity.",
    authors: "Research Team",
    year: 2024,
    status: "Ready to analyse",
  },
  {
    id: 3,
    title: "Renewable Energy Prediction Using AI",
    description:
      "Examines intelligent prediction methods for improving renewable energy generation and efficiency.",
    authors: "Research Team",
    year: 2025,
    status: "Ready to analyse",
  },
  {
    id: 4,
    title: "Deep Learning in Image Processing",
    description:
      "Introduces deep learning applications for image classification, recognition, and feature extraction.",
    authors: "Research Team",
    year: 2024,
    status: "Ready to analyse",
  },
];

export default function DashboardPage() {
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
              <h2 className={styles.statValue}>04</h2>
              <p className={styles.statNote}>Sample papers available</p>
            </article>

            <article className={styles.statCard}>
              <p className={styles.statLabel}>Papers Analysed</p>
              <h2 className={styles.statValue}>01</h2>
              <p className={styles.statNote}>Sample analysis available</p>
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

            <div className={styles.paperGrid}>
              {papers.map((paper) => (
                <article className={styles.paperCard} key={paper.id}>
                  <h3 className={styles.paperTitle}>{paper.title}</h3>

                  <p className={styles.paperDescription}>
                    {paper.description}
                  </p>

                  <p className={styles.paperMeta}>
                    {paper.authors} · {paper.year}
                  </p>

                  <p className={styles.statNote}>{paper.status}</p>

                  <Link href="/analysis" className={styles.paperLink}>
                    View Analysis →
                  </Link>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    </ProtectedRoute>
  );
}
