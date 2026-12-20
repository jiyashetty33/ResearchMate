
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar/Navbar";
import PDFUpload from "@/components/PDFUpload/PDFUpload";
import ProtectedRoute from "@/components/ProtectedRoute";
import { createPaper, deletePaperRecord } from "@/lib/papers";
import { authenticatedFetch } from "@/lib/api-client";
import { savePaperContent } from "@/lib/paper-content";
import { useAuth } from "@/context/AuthContext";
import styles from "./upload.module.css";

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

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
    if (!user) {
      setError("Please sign in again before uploading a paper.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      // Send PDF to the extraction API.
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await authenticatedFetch("/api/upload-pdf", {
        method: "POST",
        body: formData,
      });

      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          result && typeof result === "object" && "error" in result
            ? result.error
            : undefined;
        throw new Error(
          typeof message === "string" ? message : "PDF extraction failed."
        );
      }

      if (
        !result ||
        typeof result !== "object" ||
        !("text" in result) ||
        typeof result.text !== "string"
      ) {
        throw new Error("The PDF service returned no extracted text.");
      }

      const truncated =
        "truncated" in result &&
        typeof result.truncated === "boolean" &&
        result.truncated;
      const paperId = await createPaper(
        selectedFile.name.replace(/\.pdf$/i, ""),
        selectedFile.name
      );

      try {
        await savePaperContent(user.uid, paperId, {
          fileName: selectedFile.name,
          text: result.text,
          truncated,
        });
      } catch (storageError) {
        try {
          await deletePaperRecord(paperId);
        } catch {
          throw new Error(
            "The paper text could not be saved in this browser, and its Firebase record could not be removed."
          );
        }

        throw storageError;
      }

      router.push(`/analysis?paperId=${encodeURIComponent(paperId)}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to process research paper."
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
            <h2 className={styles.cardTitle}>
              Select your research paper
            </h2>

            <p className={styles.description}>
              Choose a PDF file from your device. Maximum allowed size is 10 MB.
            </p>

            <PDFUpload
              onFileSelected={handleFileSelected}
              onError={handleError}
              maxSizeMB={10}
              disabled={saving}
            />

            {error && <p role="alert">{error}</p>}

            <div className={styles.actions}>
              <button
                className={styles.analyzeButton}
                disabled={!selectedFile || saving}
                onClick={handleContinue}
              >
                {saving ? "Processing PDF..." : "Continue to Analysis →"}
              </button>
            </div>

            <p className={styles.note}>
              Paper details are saved in Firebase. Extracted text stays in this
              browser and is not uploaded to Firebase.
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
