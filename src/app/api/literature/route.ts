import { generateLiteratureSurvey } from "@/lib/research-ai";
import type { ExternalLiteratureSource } from "@/lib/research-types";
import {
  ApiRequestError,
  getAuthenticatedUserId,
  readJsonObject,
} from "@/lib/server-auth";

const MAX_DOCUMENT_CHARACTERS = 80_000;

function extractAbstract(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";

  const index = value as Record<string, unknown>;
  const words: Array<{ position: number; word: string }> = [];
  for (const [word, positions] of Object.entries(index)) {
    if (Array.isArray(positions)) {
      for (const position of positions) {
        if (typeof position === "number") words.push({ position, word });
      }
    }
  }

  return words
    .sort((left, right) => left.position - right.position)
    .map((item) => item.word)
    .join(" ");
}

function mapOpenAlexWork(value: unknown): ExternalLiteratureSource | null {
  if (!value || typeof value !== "object") return null;
  const work = value as Record<string, unknown>;

  if (typeof work.id !== "string" || typeof work.display_name !== "string") {
    return null;
  }

  const authorships = Array.isArray(work.authorships) ? work.authorships : [];
  const authors = authorships.flatMap((authorship) => {
    if (!authorship || typeof authorship !== "object") return [];
    const author = (authorship as Record<string, unknown>).author;
    if (!author || typeof author !== "object") return [];
    const name = (author as Record<string, unknown>).display_name;
    return typeof name === "string" ? [name] : [];
  }).slice(0, 15);
  const location =
    work.primary_location && typeof work.primary_location === "object"
      ? (work.primary_location as Record<string, unknown>)
      : undefined;
  const doi = typeof work.doi === "string" ? work.doi : null;
  const landingPage =
    typeof location?.landing_page_url === "string"
      ? location.landing_page_url
      : null;
  const candidateUrl = doi ?? landingPage;
  let safeUrl: string | null = null;
  if (candidateUrl) {
    try {
      const parsedUrl = new URL(candidateUrl);
      if (parsedUrl.protocol === "https:") safeUrl = parsedUrl.toString();
    } catch {
      safeUrl = null;
    }
  }

  return {
    sourceId: work.id,
    title: work.display_name.slice(0, 500),
    authors,
    publicationYear:
      typeof work.publication_year === "number" ? work.publication_year : null,
    url: safeUrl,
    abstract: extractAbstract(work.abstract_inverted_index).slice(0, 5000),
  };
}

async function findExternalSources(topic: string): Promise<ExternalLiteratureSource[]> {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("search", topic);
  url.searchParams.set("per_page", "5");
  url.searchParams.set(
    "select",
    "id,display_name,publication_year,doi,authorships,abstract_inverted_index,primary_location"
  );

  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error("OpenAlex research search is unavailable. Please try again later.");
  }

  const result: unknown = await response.json();
  if (!result || typeof result !== "object" || !("results" in result)) {
    throw new Error("OpenAlex returned an invalid response.");
  }

  if (!Array.isArray(result.results)) {
    throw new Error("OpenAlex returned no valid research records.");
  }

  return result.results
    .map(mapOpenAlexWork)
    .filter((work): work is ExternalLiteratureSource => work !== null);
}

export async function POST(request: Request) {
  try {
    if (!(await getAuthenticatedUserId(request))) {
      return Response.json({ error: "Please sign in to generate a literature survey." }, { status: 401 });
    }

    const body = await readJsonObject(request);
    const documentText = body.documentText;
    const topic = body.topic;

    if (
      typeof documentText !== "string" ||
      !documentText.trim() ||
      documentText.length > MAX_DOCUMENT_CHARACTERS ||
      typeof topic !== "string" ||
      !topic.trim() ||
      topic.length > 250
    ) {
      return Response.json(
        { error: "A paper and a topic of 250 characters or fewer are required." },
        { status: 400 }
      );
    }

    const sources = await findExternalSources(topic.trim());
    const survey = await generateLiteratureSurvey(
      documentText,
      topic.trim(),
      sources
    );

    return Response.json({ survey, sources });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("Literature survey generation error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Literature survey generation failed." },
      { status: 500 }
    );
  }
}
