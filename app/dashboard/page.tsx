"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";
import { PageIntro } from "@/components/PageIntro";
import { SearchBar } from "@/components/SearchBar";
import { StatusBadge } from "@/components/StatusBadge";
import { paper } from "@/lib/mock-data";

export default function DashboardPage() {
  const [search, setSearch] = useState("");
  const hasMatch = paper.title.toLowerCase().includes(search.trim().toLowerCase());

  return (
    <div className="page-container app-page">
      <PageIntro
        description="A calm place to pick up where you left off or start exploring a new paper."
        eyebrow="STUDENT WORKSPACE"
        title="Your research, at a glance."
      />

      <section className="dashboard-welcome">
        <div className="dashboard-welcome__copy">
          <span className="welcome-label">
            <Icon name="sparkles" /> YOUR LEARNING SPACE
          </span>
          <h2>Big ideas start with a good question.</h2>
          <p>
            Bring a paper you&apos;re curious about. We&apos;ll help you find
            your way through the key ideas.
          </p>
          <ButtonLink href="/upload">
            Upload a research paper <Icon name="arrow-right" />
          </ButtonLink>
        </div>
        <div className="welcome-illustration" aria-hidden="true">
          <span className="welcome-illustration__halo" />
          <span className="welcome-illustration__book">
            <Icon name="book" />
          </span>
          <span className="welcome-illustration__spark welcome-illustration__spark--one">✳</span>
          <span className="welcome-illustration__spark welcome-illustration__spark--two">✦</span>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="dashboard-main">
          <div className="dashboard-section-heading">
            <div>
              <p className="eyebrow">A place to begin</p>
              <h2>Explore a sample paper</h2>
            </div>
            <SearchBar
              onChange={setSearch}
              placeholder="Search sample papers"
              value={search}
            />
          </div>
          {hasMatch ? (
            <Card className="paper-list-card">
              <div className="paper-list-card__icon">
                <Icon name="file" />
              </div>
              <div className="paper-list-card__body">
                <div className="paper-list-card__labels">
                  <StatusBadge>DEMO PAPER</StatusBadge>
                  <span>{paper.year}</span>
                </div>
                <h3>{paper.title}</h3>
                <p>{paper.authors.join(", ")}</p>
                <span className="paper-list-card__journal">
                  {paper.journal} · {paper.readingTime}
                </span>
              </div>
              <ButtonLink
                aria-label="Open sample paper analysis"
                className="icon-button icon-button--link"
                href="/analysis"
                variant="quiet"
              >
                <Icon name="arrow-up-right" />
              </ButtonLink>
            </Card>
          ) : (
            <Card className="empty-search">
              <Icon name="file" />
              <p>No sample papers match “{search}”. Try another search.</p>
            </Card>
          )}
        </section>

        <aside className="dashboard-aside">
          <Card className="steps-card">
            <div className="steps-card__heading">
              <span className="steps-card__icon">
                <Icon name="target" />
              </span>
              <div>
                <p className="eyebrow">YOUR FIRST PAPER</p>
                <h3>Three steps to clarity</h3>
              </div>
            </div>
            <ol className="steps-list">
              <li>
                <span>1</span>
                <div>
                  <strong>Choose a paper</strong>
                  <small>Upload a PDF from your device</small>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>Explore the analysis</strong>
                  <small>Get to know the research at a glance</small>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>Ask a question</strong>
                  <small>Keep learning with a guided chat</small>
                </div>
              </li>
            </ol>
            <p className="demo-note">
              <Icon name="lightbulb" />
              This milestone uses sample content. Your PDF stays on your device.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
