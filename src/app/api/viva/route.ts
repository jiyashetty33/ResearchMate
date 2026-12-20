import { generateVivaPreparation } from "@/lib/research-ai";
import {
  ApiRequestError,
  getAuthenticatedUserId,
  readJsonObject,
} from "@/lib/server-auth";

const MAX_DOCUMENT_CHARACTERS = 80_000;

export async function POST(request: Request) {
  try {
    if (!(await getAuthenticatedUserId(request))) {
      return Response.json({ error: "Please sign in to prepare for your viva." }, { status: 401 });
    }

    const body = await readJsonObject(request);
    const documentText = body.documentText;

    if (
      typeof documentText !== "string" ||
      !documentText.trim() ||
      documentText.length > MAX_DOCUMENT_CHARACTERS
    ) {
      return Response.json({ error: "The paper text is missing or too large." }, { status: 400 });
    }

    const preparation = await generateVivaPreparation(documentText);
    return Response.json({ preparation });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("Viva preparation generation error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Viva preparation failed." },
      { status: 500 }
    );
  }
}
