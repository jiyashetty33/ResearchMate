
"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import PDFUpload from "@/components/PDFUpload/PDFUpload";
import ProtectedRoute from "@/components/ProtectedRoute";
import styles from "./upload.module.css";

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  function handleFileSelected(file: File) {
    setSelectedFile(file);
    setError("");
  }

  function handleError(message: string) {
    setSelectedFile(null);
    setError(message);
  }

  return (
    <ProtectedRoute>
      <div className={styles.page}>
        <Navbar activeHref="/upload" />

        <main className={styles.container}>
          <h1 className={styles.heading}>Upload Research Paper</h1>

          <p className={styles.subtitle}>
            Upload your research paper in PDF format. ResearchMate AI will
            help you understand its problem statement, objectives,
            methodology, findings and conclusion.
          </p>

          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Select your research paper</h2>

            <p className={styles.description}>
              Choose a PDF file from your device. Maximum allowed size is 10 MB.
            </p>

            <PDFUpload
              onFileSelected={handleFileSelected}
              onError={handleError}
              maxSizeMB={10}
            />

            {error && <p role="alert">{error}</p>}

            <div className={styles.actions}>
              <button
                className={styles.analyzeButton}
                disabled={!selectedFile}
                onClick={() => {
                  if (selectedFile) {
                    sessionStorage.setItem(
                      "researchmateFileName",
                      selectedFile.name
                    );
                    window.location.href = "/analysis";
                  }
                }}
              >
                Continue to Analysis →
              </button>
            </div>

            <p className={styles.note}>
              Note: This is a frontend demonstration. The selected PDF is
              validated in your browser, but its contents are not yet uploaded
              to an AI service or analysed.
            </p>
          </section>

          <p style={{ marginTop: "24px" }}>
            <Link href="/dashboard">← Back to Dashboard</Link>
          </p>
        </main>
      </div>
    </ProtectedRoute>
  );
}

