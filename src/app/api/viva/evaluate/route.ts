import { evaluateVivaAnswer } from "@/lib/research-ai";
import {
  ApiRequestError,
  getAuthenticatedUserId,
  readJsonObject,
} from "@/lib/server-auth";

const MAX_DOCUMENT_CHARACTERS = 80_000;

export async function POST(request: Request) {
  try {
    if (!(await getAuthenticatedUserId(request))) {
      return Response.json({ error: "Please sign in to evaluate your answer." }, { status: 401 });
    }

    const body = await readJsonObject(request);
    const { documentText, question, suggestedAnswer, studentAnswer } = body;

    if (
      typeof documentText !== "string" ||
      !documentText.trim() ||
      documentText.length > MAX_DOCUMENT_CHARACTERS ||
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 2_000 ||
      typeof suggestedAnswer !== "string" ||
      suggestedAnswer.length > 5_000 ||
      typeof studentAnswer !== "string" ||
      !studentAnswer.trim() ||
      studentAnswer.length > 5_000
    ) {
      return Response.json(
        { error: "The paper, question, or answer is missing or too long." },
        { status: 400 }
      );
    }

    const evaluation = await evaluateVivaAnswer(
      documentText,
      question,
      suggestedAnswer,
      studentAnswer
    );
    return Response.json({ evaluation });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("Viva answer evaluation error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Viva answer evaluation failed." },
      { status: 500 }
    );
  }
}
