import { answerPaperQuestion } from "@/lib/research-ai";
import {
  ApiRequestError,
  getAuthenticatedUserId,
  readJsonObject,
} from "@/lib/server-auth";

const MAX_DOCUMENT_CHARACTERS = 80_000;
const MAX_QUESTION_CHARACTERS = 2_000;
const MAX_HISTORY_MESSAGE_CHARACTERS = 8_000;
const MAX_HISTORY_ITEMS = 8;

interface ChatHistoryItem {
  sender: "user" | "ai";
  text: string;
}

function isChatHistory(value: unknown): value is ChatHistoryItem[] {
  return (
    Array.isArray(value) &&
    value.length <= MAX_HISTORY_ITEMS &&
    value.every(
      (item) =>
        item &&
        typeof item === "object" &&
        ((item as Record<string, unknown>).sender === "user" ||
          (item as Record<string, unknown>).sender === "ai") &&
        typeof (item as Record<string, unknown>).text === "string" &&
        ((item as Record<string, unknown>).text as string).length <=
          MAX_HISTORY_MESSAGE_CHARACTERS
    )
  );
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);

    if (!userId) {
      return Response.json({ error: "Please sign in to use paper chat." }, { status: 401 });
    }

    const body = await readJsonObject(request);
    const question = body.question;
    const documentText = body.documentText;
    const history = body.history ?? [];

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > MAX_QUESTION_CHARACTERS
    ) {
      return Response.json(
        { error: "Enter a question of 2,000 characters or fewer." },
        { status: 400 }
      );
    }

    if (
      typeof documentText !== "string" ||
      !documentText.trim() ||
      documentText.length > MAX_DOCUMENT_CHARACTERS
    ) {
      return Response.json(
        { error: "The paper text is missing or exceeds the supported size." },
        { status: 400 }
      );
    }

    if (!isChatHistory(history)) {
      return Response.json({ error: "Invalid conversation history." }, { status: 400 });
    }

    const answer = await answerPaperQuestion(
      documentText,
      question.trim(),
      history
    );

    return Response.json({ answer });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("Chat API error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Unable to answer this question." },
      { status: 500 }
    );
  }
}
