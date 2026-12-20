import {
  generateLearningMaterial,
} from "@/lib/research-ai";
import type { LearningFeature } from "@/lib/research-types";
import {
  ApiRequestError,
  getAuthenticatedUserId,
  readJsonObject,
} from "@/lib/server-auth";

const MAX_DOCUMENT_CHARACTERS = 80_000;
const FEATURES: LearningFeature[] = [
  "beginner",
  "terms",
  "notes",
  "mcqs",
  "short-answers",
  "long-answers",
  "summary",
  "study-guide",
];

export async function POST(request: Request) {
  try {
    if (!(await getAuthenticatedUserId(request))) {
      return Response.json({ error: "Please sign in to generate study materials." }, { status: 401 });
    }

    const body = await readJsonObject(request);
    const documentText = body.documentText;
    const feature = body.feature;

    if (
      typeof documentText !== "string" ||
      !documentText.trim() ||
      documentText.length > MAX_DOCUMENT_CHARACTERS ||
      typeof feature !== "string" ||
      !FEATURES.includes(feature as LearningFeature)
    ) {
      return Response.json({ error: "The paper or learning feature is invalid." }, { status: 400 });
    }

    const content = await generateLearningMaterial(
      documentText,
      feature as LearningFeature
    );
    return Response.json({ content });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("Learning material generation error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Learning material generation failed." },
      { status: 500 }
    );
  }
}
