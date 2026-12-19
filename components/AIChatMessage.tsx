import { Icon } from "@/components/Icon";

export function AIChatMessage({
  role,
  content,
}: {
  role: "assistant" | "user";
  content: string;
}) {
  const isAssistant = role === "assistant";

  return (
    <article
      aria-label={isAssistant ? "ResearchMate answer" : "Your question"}
      className={`chat-message chat-message--${role}`}
    >
      <div className="chat-avatar" aria-hidden="true">
        {isAssistant ? <Icon name="sparkles" /> : "Y"}
      </div>
      <div className="chat-message__body">
        <span className="chat-message__name">
          {isAssistant ? "ResearchMate" : "You"}
        </span>
        <p>{content}</p>
      </div>
    </article>
  );
}
