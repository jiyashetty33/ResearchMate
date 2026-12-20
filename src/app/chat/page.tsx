"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar/Navbar";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { authenticatedFetch } from "@/lib/api-client";
import { getPaper } from "@/lib/papers";
import {
  getPaperContent,
  savePaperChatHistory,
} from "@/lib/paper-content";
import type { StoredChatMessage } from "@/lib/research-types";
import styles from "./chat.module.css";

type ChatPageStatus = "loading" | "ready" | "missing" | "error";

function isStoredMessage(value: unknown): value is StoredChatMessage {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "string" &&
    (record.sender === "user" || record.sender === "ai") &&
    typeof record.text === "string"
  );
}

function ChatContent() {
  const [paperId, setPaperId] = useState("");
  const [loadedUserId, setLoadedUserId] = useState("");
  const [paperName, setPaperName] = useState("");
  const [documentText, setDocumentText] = useState("");
  const [status, setStatus] = useState<ChatPageStatus>("loading");
  const [messages, setMessages] = useState<StoredChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const requestedPaperId = searchParams.get("paperId");

  useEffect(() => {
    if (!user) return;
    const userId = user.uid;
    let cancelled = false;

    void Promise.resolve().then(async () => {
      if (cancelled) return;
      const selectedPaperId = requestedPaperId;

      if (!selectedPaperId) {
        if (!cancelled) {
          setPaperId("");
          setLoadedUserId(userId);
          setStatus("missing");
        }
        return;
      }

      try {
        const [paper, stored] = await Promise.all([
          getPaper(selectedPaperId),
          getPaperContent(userId, selectedPaperId),
        ]);

        if (!paper || !stored?.text) {
          if (!cancelled) {
            setPaperId(selectedPaperId);
            setLoadedUserId(userId);
            setStatus("missing");
          }
          return;
        }

        if (cancelled) return;
        setPaperId(selectedPaperId);
        setLoadedUserId(userId);
        setPaperName(paper.title);
        setDocumentText(stored.text);
        setMessages((stored.chatHistory ?? []).filter(isStoredMessage).slice(-100));
        setStatus("ready");
      } catch (loadError) {
        if (!cancelled) {
          setPaperId(selectedPaperId);
          setLoadedUserId(userId);
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load this paper."
          );
          setStatus("error");
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [requestedPaperId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedQuestion = question.trim();
    if (
      !trimmedQuestion ||
      loading ||
      !paperId ||
      paperId !== (requestedPaperId ?? "") ||
      loadedUserId !== user?.uid ||
      status !== "ready" ||
      !documentText ||
      !user
    ) {
      return;
    }

    const userMessage: StoredChatMessage = {
      id: `${Date.now()}-user`,
      sender: "user",
      text: trimmedQuestion,
    };
    const history = [...messages, userMessage].slice(-100);
    setMessages(history);
    setQuestion("");
    setError("");
    setLoading(true);

    try {
      const response = await authenticatedFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmedQuestion,
          documentText,
          history: messages.slice(-8).map(({ sender, text }) => ({ sender, text })),
        }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        const message =
          result && typeof result === "object" && "error" in result
            ? result.error
            : undefined;
        throw new Error(
          typeof message === "string" ? message : "Failed to get an AI response."
        );
      }

      if (
        !result ||
        typeof result !== "object" ||
        !("answer" in result) ||
        typeof result.answer !== "string"
      ) {
        throw new Error("The AI service returned no answer.");
      }

      const nextMessages = [
        ...history,
        {
          id: `${Date.now()}-ai`,
          sender: "ai" as const,
          text: result.answer,
        },
      ].slice(-100);
      setMessages(nextMessages);
      await savePaperChatHistory(user.uid, paperId, nextMessages.slice(-100));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to connect to ResearchMate AI. Please try again."
      );
      try {
        await savePaperChatHistory(user.uid, paperId, history);
      } catch (storageError) {
        setError(
          `${requestError instanceof Error ? requestError.message : "The AI request failed."} Conversation history could not be saved in this browser.`
        );
        console.error("Chat history storage error:", storageError);
      }
    } finally {
      setLoading(false);
    }
  }

  const currentRequestLoaded =
    paperId === (requestedPaperId ?? "") && loadedUserId === user?.uid;
  const visibleStatus = currentRequestLoaded ? status : "loading";

  return (
    <ProtectedRoute>
      <div className={styles.page}>
        <Navbar activeHref="/chat" />

        <main className={styles.container}>
          <h1 className={styles.heading}>AI Research Assistant</h1>
          <p className={styles.subtitle}>
            {paperName
              ? `Ask questions about ${paperName}.`
              : "Ask questions grounded in your uploaded research paper."}
          </p>

          {visibleStatus === "loading" && (
            <p role="status">Loading your selected research paper…</p>
          )}

          {visibleStatus === "missing" && (
            <div className={styles.missingPaper} role="status">
              <p>
                Select a saved paper to chat. If its PDF text is missing from
                this browser, upload it again first.
              </p>
              <Link href="/dashboard">Open dashboard</Link>
              <Link href="/upload">Upload a paper</Link>
            </div>
          )}

          {visibleStatus === "error" && (
            <p className={styles.error} role="alert">{error}</p>
          )}

          {visibleStatus === "ready" && (
            <section className={styles.chatCard}>
              <header className={styles.chatHeader}>
                <div className={styles.aiIcon} aria-hidden="true">AI</div>
                <div>
                  <h2 className={styles.headerTitle}>ResearchMate Assistant</h2>
                  <p className={styles.headerStatus}>
                    {loading ? "Generating a paper-based answer…" : "Using this paper as context"}
                  </p>
                </div>
              </header>

              <div className={styles.messages} aria-live="polite">
                {messages.length === 0 && (
                  <p className={styles.emptyChat}>
                    Ask about the paper’s problem, methodology, findings, or
                    limitations.
                  </p>
                )}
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
                {loading && (
                  <p className={`${styles.message} ${styles.aiMessage}`} role="status">
                    ResearchMate AI is reviewing relevant paper sections…
                  </p>
                )}
                <div ref={messagesEndRef} />
              </div>

              {error && <p className={styles.error} role="alert">{error}</p>}

              <form className={styles.inputArea} onSubmit={handleSubmit}>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Ask a question about this paper…"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  aria-label="Ask a question about this paper"
                  maxLength={2000}
                  disabled={loading}
                />
                <button
                  className={styles.sendButton}
                  type="submit"
                  disabled={!question.trim() || loading}
                >
                  {loading ? "Sending…" : "Send"}
                </button>
              </form>
            </section>
          )}

          <Link href="/dashboard" className={styles.backLink}>
            ← Back to Dashboard
          </Link>
        </main>
      </div>
    </ProtectedRoute>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<p role="status">Loading paper chat…</p>}>
      <ChatContent />
    </Suspense>
  );
}
