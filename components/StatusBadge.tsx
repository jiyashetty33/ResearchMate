import type { ReactNode } from "react";

export function StatusBadge({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: "blue" | "green" | "teal" | "gray";
}) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
