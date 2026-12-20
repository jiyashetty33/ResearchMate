"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import styles from "./Navbar.module.css";

export interface NavbarItem {
  label: string;
  href: string;
}

export interface NavbarProps {
  items?: NavbarItem[];
  activeHref?: string;
}

const defaultItems: NavbarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "My Papers", href: "/library" },
  { label: "Upload", href: "/upload" },
  { label: "Analysis", href: "/analysis" },
  { label: "Explore Papers", href: "/papers" },
  { label: "Chat", href: "/chat" },
  { label: "Study Tools", href: "/learning" },
];

export default function Navbar({ items = defaultItems, activeHref }: NavbarProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");

    try {
      await signOut(auth);
      router.replace("/login");
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Unable to sign out."
      );
    }
  }

  return (
    <>
      <nav className={styles.navbar} aria-label="Primary navigation">
        <Link className={styles.brand} href="/" aria-label="ResearchMate AI home">
          <span className={styles.brandMark}>RM</span>
          <span>ResearchMate AI</span>
        </Link>

        <div className={styles.links}>
          {items.map((item) => (
            <Link
              key={item.href}
              className={`${styles.link}${activeHref === item.href ? ` ${styles.active}` : ""}`}
              href={item.href}
              aria-current={activeHref === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          {user ? (
            <button type="button" className={styles.logoutButton} onClick={handleLogout}>
              Log out
            </button>
          ) : (
            <Link className={styles.link} href="/login">Sign in</Link>
          )}
        </div>
      </nav>
      {logoutError && <p className={styles.logoutError} role="alert">{logoutError}</p>}
    </>
  );
}
