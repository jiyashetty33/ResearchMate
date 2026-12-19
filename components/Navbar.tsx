"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/Icon";

const navigation = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/upload", label: "Upload paper" },
  { href: "/analysis", label: "Analysis" },
  { href: "/chat", label: "Ask AI" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link
          aria-label="ResearchMate AI home"
          className="brand"
          href="/"
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-mark">
            <Icon name="book" />
          </span>
          <span className="brand-name">
            ResearchMate<span> AI</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="desktop-nav">
          {navigation.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`nav-link${active ? " nav-link--active" : ""}`}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="nav-action">
          <Link className="nav-workspace" href="/dashboard">
            Open workspace <Icon name="arrow-up-right" />
          </Link>
        </div>

        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          <Icon name={menuOpen ? "x" : "menu"} />
        </button>
      </div>
      {menuOpen && (
        <nav aria-label="Mobile navigation" className="mobile-nav">
          {navigation.map((item) => (
            <Link
              aria-current={pathname === item.href ? "page" : undefined}
              className="mobile-nav-link"
              href={item.href}
              key={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            className="mobile-nav-link mobile-nav-link--accent"
            href="/dashboard"
            onClick={() => setMenuOpen(false)}
          >
            Open workspace <Icon name="arrow-up-right" />
          </Link>
        </nav>
      )}
    </header>
  );
}
