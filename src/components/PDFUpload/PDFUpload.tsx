"use client";

import { ChangeEvent, useId, useState } from "react";
import styles from "./PDFUpload.module.css";

export interface PDFUploadProps {
  onFileSelected?: (file: File) => void;
  onError?: (message: string) => void;
  maxSizeMB?: number;
  disabled?: boolean;
}

export default function PDFUpload({
  onFileSelected,
  onError,
  maxSizeMB = 10,
  disabled = false,
}: PDFUploadProps) {
  const inputId = useId();
  const [filename, setFilename] = useState("");
  const [error, setError] = useState("");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    let message = "";
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      message = "Please select a PDF file.";
    } else if (file.size > maxSizeMB * 1024 * 1024) {
      message = `The PDF must be smaller than ${maxSizeMB} MB.`;
    }

    if (message) {
      setError(message);
      setFilename("");
      event.target.value = "";
      onError?.(message);
      return;
    }

    setError("");
    setFilename(file.name);
    onFileSelected?.(file);
  }

  return (
    <div className={styles.upload}>
      <label className={`${styles.dropzone}${disabled ? ` ${styles.disabled}` : ""}`} htmlFor={inputId}>
        <span className={styles.icon} aria-hidden="true">
          PDF
        </span>
        <span className={styles.title}>Choose a PDF research paper</span>
        <span className={styles.hint}>PDF only, up to {maxSizeMB} MB</span>
      </label>
      <input
        id={inputId}
        className={styles.input}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleChange}
        disabled={disabled}
      />
      {filename && (
        <p className={styles.filename} aria-live="polite">
          Selected: <strong>{filename}</strong>
        </p>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
