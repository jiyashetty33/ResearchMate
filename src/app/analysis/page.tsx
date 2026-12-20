
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import PaperAnalysisCard from "@/components/PaperAnalysisCard/PaperAnalysisCard";
import ProtectedRoute from "@/components/ProtectedRoute";
import styles from "./analysis.module.css";

export default function AnalysisPage() {
  const [fileName, setFileName] = useState("Sample Research Paper.pdf");

  useEffect(() => {
    const savedFileName = sessionStorage.getItem("researchmateFileName");

    if (savedFileName) {
      setFileName(savedFileName);
    }
  }, []);

  return (
    <ProtectedRoute>
      <div className={styles.page}>
        <Navbar activeHref="/analysis" />

        <main className={styles.container}>
          <h1 className={styles.heading}>Research Paper Analysis</h1>

          <p className={styles.subtitle}>
            Understand the important concepts and key information
            from your research paper.
          </p>

          <section className={styles.paperInfo}>
            <p className={styles.paperLabel}>Selected Research Paper</p>
            <p className={styles.paperName}>{fileName}</p>
          </section>

          <div className={styles.demoNote}>
            <strong>Demo notice:</strong> The analysis below is sample
            demonstration content. The uploaded PDF is not yet read or
            analysed by an AI service.
          </div>

          <PaperAnalysisCard
            title="Artificial Intelligence in Healthcare"
            abstract="This research explores how artificial intelligence can support healthcare through medical data analysis, disease prediction and clinical decision-making."
            problemStatement="Traditional healthcare systems may face challenges in early disease detection, medical data processing and timely diagnosis."
            objectives={[
              "Study the applications of AI in healthcare.",
              "Understand how machine learning supports disease prediction.",
              "Explore the benefits and challenges of AI-based diagnosis.",
            ]}
            methodology="The study reviews existing research on AI applications in healthcare and examines machine learning approaches used for analysing medical data."
            keyFindings={[
              "AI can assist in identifying patterns in medical data.",
              "Machine learning can support early disease prediction.",
              "Data quality and patient privacy remain important challenges.",
            ]}
            conclusion="Artificial intelligence has the potential to support healthcare professionals by improving medical data analysis and assisting clinical decisions. Further research is required to address reliability, privacy and implementation challenges."
          />

          <div className={styles.actions}>
            <Link href="/dashboard" className={styles.button}>
              ← Dashboard
            </Link>

            <Link
              href="/chat"
              className={`${styles.button} ${styles.secondaryButton}`}
            >
              Ask AI Questions →
            </Link>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
