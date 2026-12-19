"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { PageIntro } from "@/components/PageIntro";
import { PDFUpload } from "@/components/PDFUpload";

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  function handleFileSelected(file: File | null) {
    setSelectedFile(file);
    if (file) {
      window.sessionStorage.setItem("researchmate-paper-name", file.name);
    } else {
      window.sessionStorage.removeItem("researchmate-paper-name");
    }
  }

  return (
    <div className="page-container app-page app-page--narrow">
      <PageIntro
        description="Bring a paper you’re studying. This demo keeps the file on your device and uses sample analysis content."
        eyebrow="STEP 01 · YOUR PAPER"
        title="Upload Research Paper"
      />

      <Card className="upload-card">
        <div className="upload-card__heading">
          <span className="upload-card__step">01</span>
          <div>
            <h2>Choose your research paper</h2>
            <p>PDF only · Your file stays in this browser demo</p>
          </div>
        </div>
        <PDFUpload
          onFileSelected={handleFileSelected}
          selectedFile={selectedFile}
        />
        <div className="upload-card__footer">
          <span className="privacy-note">
            <Icon name="check" /> No file is sent to a server
          </span>
          {selectedFile ? (
            <ButtonLink href="/analysis">
              Continue to analysis <Icon name="arrow-right" />
            </ButtonLink>
          ) : (
            <span className="continue-hint">Choose a PDF to continue</span>
          )}
        </div>
      </Card>

      <div className="upload-next-step">
        <span className="upload-next-step__icon">
          <Icon name="sparkles" />
        </span>
        <p>
          <strong>What happens next?</strong>
          <span>
            You’ll see a structured sample analysis. PDF reading and AI
            processing aren’t connected in this demo yet.
          </span>
        </p>
      </div>
    </div>
  );
}
