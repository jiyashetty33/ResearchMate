"use client";

import { useState, FormEvent, useRef, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import styles from "./chat.module.css";

interface Message {
  id: number;
  text: string;
  sender: "user" | "ai";
}

export default function ChatPage() {
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "ai",
      text: "Hello! I'm ResearchMate AI. You can ask me questions about research papers, methodologies, objectives, findings, and more. How can I help you?",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, error]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      sender: "user",
      text: trimmedQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);
    setQuestion("");
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: trimmedQuestion }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to get a response.");
      }

      const aiMessage: Message = {
        id: Date.now() + 1,
        sender: "ai",
        text:
          typeof data.answer === "string"
            ? data.answer
            : JSON.stringify(data.answer),
      };

      setMessages((previous) => [...previous, aiMessage]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <Navbar activeHref="/chat" />

      <main className={styles.container}>
        <h1 className={styles.heading}>AI Research Assistant</h1>

        <p className={styles.subtitle}>
          Ask questions and explore research concepts through conversation.
        </p>

        <section className={styles.chatCard}>
          <header className={styles.chatHeader}>
            <div className={styles.aiIcon}>AI</div>
            <div>
              <h2 className={styles.headerTitle}>ResearchMate Assistant</h2>
              <p className={styles.headerStatus}>Gemini AI connected</p>
            </div>
          </header>

          <div className={styles.messages}>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`${styles.message} ${
                  message.sender === "user"
                    ? styles.userMessage
                    : styles.aiMessage
                }`}
              >
                <span className={styles.messageLabel}>
                  {message.sender === "user" ? "You" : "ResearchMate AI"}
                </span>
                {message.text}
              </div>
            ))}

            {isLoading && (
              <div className={`${styles.message} ${styles.aiMessage}`}>
                ResearchMate AI is thinking...
              </div>
            )}

            {error && (
              <div className={`${styles.message} ${styles.aiMessage}`}>
                Error: {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form className={styles.inputArea} onSubmit={handleSubmit}>
            <input
              className={styles.input}
              type="text"
              placeholder="Ask a research question..."
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              aria-label="Type your question"
            />

            <button
              className={styles.sendButton}
              type="submit"
              disabled={!question.trim() || isLoading}
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </form>
        </section>

        <Link href="/dashboard" className={styles.backLink}>
          ← Back to Dashboard
        </Link>
      </main>
    </div>
  );
}