"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";

export function PDFUpload({
  selectedFile,
  onFileSelected,
}: {
  selectedFile: File | null;
  onFileSelected: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  function chooseFile(file: File | undefined) {
    if (!file) return;

    const hasPdfExtension = file.name.toLowerCase().endsWith(".pdf");
    const hasPdfMime = file.type === "application/pdf";
    if (!hasPdfExtension || (file.type !== "" && !hasPdfMime)) {
      onFileSelected(null);
      setError("That file isn't a PDF. Choose a .pdf file to continue.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setError("");
    onFileSelected(file);
  }

  return (
    <div>
      <div
        className={`upload-dropzone${dragging ? " upload-dropzone--active" : ""}${error ? " upload-dropzone--error" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (
            !(event.relatedTarget instanceof Node) ||
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            setDragging(false);
          }
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          chooseFile(event.dataTransfer.files[0]);
        }}
      >
        <input
          accept=".pdf,application/pdf"
          aria-label="Choose a PDF research paper"
          className="visually-hidden"
          onChange={(event) => chooseFile(event.currentTarget.files?.[0])}
          ref={inputRef}
          type="file"
        />
        <div className="upload-icon">
          <Icon name="file-up" />
        </div>
        <h2>Drop your paper here</h2>
        <p>or select a file from your device</p>
        <Button
          onClick={() => inputRef.current?.click()}
          type="button"
          variant="secondary"
        >
          Browse files
        </Button>
        <span className="upload-formats">PDF files only</span>
      </div>
      {error && (
        <p className="form-message form-message--error" role="alert">
          {error}
        </p>
      )}
      {selectedFile && (
        <div className="selected-file" role="status">
          <span className="selected-file__icon">
            <Icon name="file-check" />
          </span>
          <span className="selected-file__details">
            <strong>{selectedFile.name}</strong>
            <span>
              PDF document ·{" "}
              {selectedFile.size < 1024 * 1024
                ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`
                : `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`}
            </span>
          </span>
          <button
            aria-label="Remove selected file"
            className="icon-button"
            onClick={() => {
              onFileSelected(null);
              setError("");
              if (inputRef.current) inputRef.current.value = "";
            }}
            type="button"
          >
            <Icon name="x" />
          </button>
        </div>
      )}
    </div>
  );
}
