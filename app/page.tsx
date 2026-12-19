import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import { Card } from "@/components/Card";
import { Icon } from "@/components/Icon";

const features = [
  {
    icon: "file-up" as const,
    number: "01",
    title: "Bring your paper",
    description:
      "Choose a research paper PDF and get a clear place to start exploring its ideas.",
  },
  {
    icon: "book" as const,
    number: "02",
    title: "See the bigger picture",
    description:
      "Find the abstract, approach, key findings, and conclusion in one easy-to-scan view.",
  },
  {
    icon: "message" as const,
    number: "03",
    title: "Ask questions",
    description:
      "Explore a paper with helpful, student-friendly answers to common research questions.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero__grid" aria-hidden="true" />
        <div className="hero__inner page-container">
          <div className="hero__copy">
            <div className="hero-kicker">
              <span className="hero-kicker__sparkle">
                <Icon name="sparkles" />
              </span>
              A clearer way to explore research
            </div>
            <h1>
              Research papers,
              <br />
              <span>made easier to understand.</span>
            </h1>
            <p className="hero__description">
              Make sense of complex ideas without getting lost in the details.
              Explore the key parts of a paper and learn at your own pace.
            </p>
            <div className="hero__actions">
              <ButtonLink href="/dashboard">
                Get started <Icon name="arrow-right" />
              </ButtonLink>
              <Link className="text-link" href="#how-it-works">
                Explore the platform <Icon name="chevron-down" />
              </Link>
            </div>
            <div className="hero-note">
              <span className="hero-note__avatars" aria-hidden="true">
                <span>R</span>
                <span>M</span>
                <span>A</span>
              </span>
              <span>A thoughtful workspace for curious students</span>
            </div>
          </div>

          <div className="hero-preview" aria-label="Preview of a paper analysis">
            <div className="hero-preview__top">
              <div>
                <span className="preview-overline">PAPER OVERVIEW</span>
                <p className="preview-title">Understanding a research paper</p>
              </div>
              <span className="preview-dot" />
            </div>
            <div className="preview-paper">
              <span className="preview-paper__tag">SAMPLE ANALYSIS</span>
              <h2>A lighter approach to crop disease detection</h2>
              <p>
                A quick guide to the research question, method, and what the
                results might mean.
              </p>
              <div className="preview-divider" />
              <div className="preview-highlight">
                <span className="preview-highlight__icon">
                  <Icon name="lightbulb" />
                </span>
                <span>
                  <strong>The big idea</strong>
                  <small>
                    Could a smaller model still help identify crop diseases?
                  </small>
                </span>
              </div>
            </div>
            <div className="preview-chat">
              <span className="preview-chat__avatar">
                <Icon name="sparkles" />
              </span>
              <span>
                <strong>ResearchMate</strong>
                <small>Let&apos;s unpack the paper, one idea at a time.</small>
              </span>
              <span className="preview-chat__arrow">
                <Icon name="arrow-up-right" />
              </span>
            </div>
            <span className="preview-orbit preview-orbit--one" aria-hidden="true" />
            <span className="preview-orbit preview-orbit--two" aria-hidden="true" />
          </div>
        </div>
        <div className="hero-bottom page-container">
          <span>YOUR RESEARCH, MADE MORE APPROACHABLE</span>
          <span className="hero-bottom__line" />
          <span>BUILT FOR LEARNING</span>
        </div>
      </section>

      <section className="features-section" id="how-it-works">
        <div className="page-container">
          <div className="section-heading">
            <p className="eyebrow">A better way to learn</p>
            <h2>From dense pages to clear ideas.</h2>
            <p>
              A focused workspace that helps you move from reading to
              understanding, at your own pace.
            </p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <Card className="feature-card" key={feature.number}>
                <div className="feature-card__top">
                  <span className="feature-icon">
                    <Icon name={feature.icon} />
                  </span>
                  <span className="feature-number">{feature.number}</span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <span className="feature-card__line" />
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-cta">
        <div className="page-container landing-cta__inner">
          <div>
            <p className="eyebrow eyebrow--light">Your next paper starts here</p>
            <h2>Curiosity deserves clear answers.</h2>
          </div>
          <ButtonLink href="/dashboard" variant="secondary">
            Open your workspace <Icon name="arrow-right" />
          </ButtonLink>
        </div>
      </section>
      <footer className="site-footer">
        <div className="page-container site-footer__inner">
          <Link className="brand brand--footer" href="/">
            <span className="brand-mark">
              <Icon name="book" />
            </span>
            <span className="brand-name">
              ResearchMate<span> AI</span>
            </span>
          </Link>
          <p>Making research easier to explore, understand, and learn from.</p>
          <span>© 2026 ResearchMate AI · Student learning demo</span>
        </div>
      </footer>
    </>
  );
}
