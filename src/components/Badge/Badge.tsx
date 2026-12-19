import type { HTMLAttributes } from "react";
import styles from "./Badge.module.css";

export type BadgeStatus = "uploaded" | "processing" | "analyzed";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status: BadgeStatus;
  label?: string;
}

const defaultLabels: Record<BadgeStatus, string> = {
  uploaded: "Uploaded",
  processing: "Processing",
  analyzed: "Analyzed",
};

export default function Badge({ status, label, className = "", ...props }: BadgeProps) {
  return (
    <span
      className={`${styles.badge} ${styles[status]}${className ? ` ${className}` : ""}`}
      {...props}
    >
      {label ?? defaultLabels[status]}
    </span>
  );
}
