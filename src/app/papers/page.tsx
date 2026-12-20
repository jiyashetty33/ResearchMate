
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import styles from "./papers.module.css";

interface Paper {
  id: string;
  title: string;
  year: number | null;
  doi: string | null;
  citations: number;
  authors: string[];
  url: string | null;
}

export default function PapersPage() {
  const [query, setQuery] = useState("");
  const [papers, setPapers] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuery = query.trim();

    if (!trimmedQuery || isLoading) return;

    setIsLoading(true);
    setError("");
    setPapers([]);
    setHasSearched(true);

    try {
      const response = await fetch(
        `/api/papers?q=${encodeURIComponent(trimmedQuery)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Paper search failed.");
      }

      setPapers(data.papers);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <Navbar activeHref="/papers" />

      <main className={styles.container}>
        <h1 className={styles.heading}>Explore Research Papers</h1>

        <p className={styles.subtitle}>
          Discover academic research papers from the OpenAlex research database.
        </p>

        <section className={styles.searchCard}>
          <form className={styles.searchForm} onSubmit={handleSearch}>
            <input
              className={styles.input}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search topics like artificial intelligence..."
              aria-label="Search research papers"
            />

            <button
              className={styles.searchButton}
              type="submit"
              disabled={!query.trim() || isLoading}
            >
              {isLoading ? "Searching..." : "Search"}
            </button>
          </form>
        </section>

        {isLoading && (
          <p className={styles.message}>
            Searching research papers...
          </p>
        )}

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        {!isLoading && hasSearched && papers.length === 0 && !error && (
          <p className={styles.message}>
            No research papers found. Try another topic.
          </p>
        )}

        {papers.length > 0 && (
          <section className={styles.results}>
            <h2 className={styles.resultHeading}>
              Search Results ({papers.length})
            </h2>

            {papers.map((paper) => (
              <article className={styles.paperCard} key={paper.id}>
                <h3 className={styles.paperTitle}>
                  {paper.title}
                </h3>

                <p className={styles.paperDetails}>
                  Year: {paper.year ?? "Not available"}
                </p>

                <p className={styles.paperDetails}>
                  Authors:{" "}
                  {paper.authors.length
                    ? paper.authors.join(", ")
                    : "Not available"}
                </p>

                <p className={styles.paperDetails}>
                  Citations: {paper.citations}
                </p>

                {paper.doi && (
                  <a
                    className={styles.paperLink}
                    href={paper.doi}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View DOI
                  </a>
                )}

                {paper.url && (
                  <a
                    className={styles.paperLink}
                    href={paper.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Read Research Paper →
                  </a>
                )}
              </article>
            ))}
          </section>
        )}

        <Link href="/dashboard" className={styles.backLink}>
          ← Back to Dashboard
        </Link>
      </main>
    </div>
  );
}
