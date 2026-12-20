
"use client";

import { useState, FormEvent, useRef, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import styles from "./chat.module.css";

interface Message {
  id: number;
  text: string;
  sender: "user" | "ai";
}

export default function ChatPage() {
  const [question, setQuestion] = useState("");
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
  }, [messages]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) return;

    const userMessage: Message = {
      id: Date.now(),
      sender: "user",
      text: trimmedQuestion,
    };

    const aiMessage: Message = {
      id: Date.now() + 1,
      sender: "ai",
      text: "Thanks for your question! This is a demonstration response. In the full version of ResearchMate AI, an AI model will analyse your research paper and provide an answer based on its actual content.",
    };

    setMessages((previous) => [...previous, userMessage, aiMessage]);
    setQuestion("");
  }

  return (
    <ProtectedRoute>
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
                <p className={styles.headerStatus}>Demo assistant</p>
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
                disabled={!question.trim()}
              >
                Send
              </button>
            </form>
          </section>

          <div className={styles.demoNote}>
            <strong>Demo notice:</strong> Chat currently uses sample responses.
            It is not connected to a real AI model or uploaded PDF.
          </div>

          <Link href="/dashboard" className={styles.backLink}>
            ← Back to Dashboard
          </Link>
        </main>
      </div>
    </ProtectedRoute>
  );
}
