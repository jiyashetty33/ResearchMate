
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import styles from "./page.module.css";

const features = [
  {
    number: "01",
    title: "Upload Research Papers",
    description:
      "Select and upload research papers in PDF format through a simple interface.",
  },
  {
    number: "02",
    title: "Understand Research",
    description:
      "Explore abstracts, problem statements, objectives, methodologies and findings.",
  },
  {
    number: "03",
    title: "Ask Research Questions",
    description:
      "Use the question and answer interface to explore research concepts.",
  },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <Navbar />

      <main>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>
              AI-POWERED RESEARCH LEARNING PLATFORM
            </span>

            <h1 className={styles.heading}>
              Understand Research.
              <br />
              <span>Learn Smarter.</span>
            </h1>

            <p className={styles.description}>
              ResearchMate AI helps students explore research papers,
              understand important concepts and learn from academic
              research through a simple learning platform.
            </p>

            <div className={styles.actions}>
              <Link href="/upload" className={styles.primaryButton}>
                Get Started →
              </Link>

              <Link href="/dashboard" className={styles.secondaryButton}>
                Explore Dashboard
              </Link>
            </div>

            <p className={styles.note}>
              Designed to make academic research easier for students.
            </p>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.visualCard}>
              <div className={styles.documentIcon}>PDF</div>
              <h3>Research Paper</h3>
              <p>Understand academic research step by step.</p>

              <div className={styles.visualLine} />
              <div className={styles.visualLine} />
              <div className={styles.visualLineShort} />

              <div className={styles.visualTag}>
                ResearchMate AI
              </div>
            </div>
          </div>
        </section>

        <section className={styles.features}>
          <div className={styles.sectionHeading}>
            <span>WHAT YOU CAN DO</span>
            <h2>Your Research Learning Companion</h2>
            <p>
              Explore the tools designed to support your research
              learning journey.
            </p>
          </div>

          <div className={styles.featureGrid}>
            {features.map((feature) => (
              <article className={styles.featureCard} key={feature.number}>
                <span className={styles.featureNumber}>
                  {feature.number}
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.cta}>
          <h2>Ready to explore research smarter?</h2>
          <p>
            Start with a research paper and explore the ResearchMate
            learning tools.
          </p>
          <Link href="/upload" className={styles.primaryButton}>
            Upload a Research Paper →
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <p>© 2026 ResearchMate AI. Built for student learning.</p>
      </footer>
    </div>
  );
}
