
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar/Navbar";
import PDFUpload from "@/components/PDFUpload/PDFUpload";
import ProtectedRoute from "@/components/ProtectedRoute";
import { createPaper } from "@/lib/papers";
import styles from "./upload.module.css";

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  function handleFileSelected(file: File) {
    setSelectedFile(file);
    setError("");
  }

  function handleError(message: string) {
    setSelectedFile(null);
    setError(message);
  }

  async function handleContinue() {
    if (!selectedFile) return;

    try {
      setSaving(true);
      setError("");

      const paperId = await createPaper(
        selectedFile.name.replace(/\.pdf$/i, ""),
        selectedFile.name
      );

      sessionStorage.setItem("researchmateFileName", selectedFile.name);
      sessionStorage.setItem("researchmatePaperId", paperId);

      router.push("/analysis");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save research paper."
      );
    } finally {
      setSaving(false);
    }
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
                disabled={!selectedFile || saving}
                onClick={handleContinue}
              >
                {saving ? "Saving..." : "Continue to Analysis →"}
              </button>
            </div>

            <p className={styles.note}>
              Your paper details are saved in Firebase. Actual PDF storage
              and AI analysis will be integrated separately.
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
