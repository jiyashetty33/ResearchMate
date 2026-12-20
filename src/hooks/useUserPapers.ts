"use client";

import { useEffect, useState } from "react";
import {
  deletePaper,
  getPapers,
  updatePaper,
  type ResearchPaper,
} from "@/lib/papers";

export function useUserPapers() {
  const [papers, setPapers] = useState<ResearchPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPapers() {
    try {
      setLoading(true);
      setError("");
      setPapers(await getPapers());
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Failed to load papers."
      );
    } finally {
      setLoading(false);
    }
  }

  async function renamePaper(paper: ResearchPaper) {
    const newTitle = window.prompt("Enter the new paper title:", paper.title);
    if (newTitle === null || !newTitle.trim()) return;

    const title = newTitle.trim();
    if (title.length > 200) {
      setError("Paper titles must be 200 characters or fewer.");
      return;
    }

    try {
      await updatePaper(paper.id, { title });
      setPapers((current) =>
        current.map((item) =>
          item.id === paper.id ? { ...item, title, updatedAt: Date.now() } : item
        )
      );
      setError("");
    } catch (updateError) {
      setError(
        updateError instanceof Error ? updateError.message : "Failed to rename paper."
      );
    }
  }

  async function removePaper(paperId: string) {
    if (!window.confirm("Delete this research paper and its local text?")) return;

    try {
      await deletePaper(paperId);
      setPapers((current) => current.filter((paper) => paper.id !== paperId));
      setError("");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : "Failed to delete paper."
      );
    }
  }

  useEffect(() => {
    let cancelled = false;

    void Promise.resolve()
      .then(() => getPapers())
      .then((result) => {
        if (!cancelled) setPapers(result);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(
            loadError instanceof Error ? loadError.message : "Failed to load papers."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    papers,
    loading,
    error,
    loadPapers,
    renamePaper,
    removePaper,
  };
}
