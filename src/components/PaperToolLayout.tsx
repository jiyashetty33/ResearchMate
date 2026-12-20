"use client";

import type { ReactNode } from "react";
import Navbar from "@/components/Navbar/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import styles from "./PaperToolLayout.module.css";

interface PaperToolLayoutProps {
  title: string;
  description: string;
  activeHref: string;
  children: ReactNode;
}

export default function PaperToolLayout({
  title,
  description,
  activeHref,
  children,
}: PaperToolLayoutProps) {
  return (
    <ProtectedRoute>
      <div className={styles.page}>
        <Navbar activeHref={activeHref} />
        <main className={styles.container}>
          <h1 className={styles.heading}>{title}</h1>
          <p className={styles.subtitle}>{description}</p>
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
