import type { HTMLAttributes, ReactNode } from "react";
import styles from "./ChatMessage.module.css";

export interface ChatMessageProps extends HTMLAttributes<HTMLDivElement> {
  sender: "user" | "ai";
  children: ReactNode;
  timestamp?: string;
}

export default function ChatMessage({
  sender,
  children,
  timestamp,
  className = "",
  ...props
}: ChatMessageProps) {
  const isUser = sender === "user";

  return (
    <div
      className={`${styles.row} ${isUser ? styles.userRow : styles.aiRow}${className ? ` ${className}` : ""}`}
      {...props}
    >
      <div className={`${styles.message} ${isUser ? styles.user : styles.ai}`}>
        <span className={styles.label}>{isUser ? "You" : "ResearchMate AI"}</span>
        <div className={styles.content}>{children}</div>
        {timestamp && <time className={styles.timestamp}>{timestamp}</time>}
      </div>
    </div>
  );
}
