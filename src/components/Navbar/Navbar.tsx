import Link from "next/link";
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
  { label: "Upload", href: "/upload" },
  { label: "Analysis", href: "/analysis" },
  { label: "Explore Papers", href: "/papers" },
  { label: "Chat", href: "/chat" },
];

export default function Navbar({ items = defaultItems, activeHref }: NavbarProps) {
  return (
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
      </div>
    </nav>
  );
}
