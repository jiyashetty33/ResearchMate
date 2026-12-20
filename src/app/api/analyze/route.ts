import {
  generatePaperAnalysis,
  InvalidPaperAnalysisResponseError,
} from "@/lib/research-ai";
import {
  ApiRequestError,
  getAuthenticatedUserId,
  readJsonObject,
} from "@/lib/server-auth";

const MAX_DOCUMENT_CHARACTERS = 80_000;

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);

    if (!userId) {
      return Response.json({ error: "Please sign in to analyze a paper." }, { status: 401 });
    }

    const body = await readJsonObject(request);
    const documentText = body.documentText;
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

    const analysis = await generatePaperAnalysis(documentText);
    return Response.json({ analysis });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    if (error instanceof InvalidPaperAnalysisResponseError) {
      return Response.json(
        {
          error:
            "The AI could not return a complete analysis after retrying. Please try again.",
          code: "INCOMPLETE_ANALYSIS",
          invalidFields: error.invalidFields,
        },
        { status: 502 }
      );
    }

    console.error("Paper analysis error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Paper analysis failed." },
      { status: 500 }
    );
  }
}
