import { connection } from "next/server";

interface OpenAlexWork {
  id: string;
  display_name: string;
  publication_year: number | null;
  doi: string | null;
  cited_by_count: number;
  authorships?: {
    author: {
      display_name: string;
    };
  }[];
  primary_location?: {
    landing_page_url: string | null;
  } | null;
}

export async function GET(request: Request) {
  await connection();

  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim();

    if (!query) {
      return Response.json(
        { error: "Please enter a research topic to search." },
        { status: 400 }
      );
    }

    const openAlexUrl = new URL("https://api.openalex.org/works");

    openAlexUrl.searchParams.set("search", query);
    openAlexUrl.searchParams.set("per_page", "10");
    openAlexUrl.searchParams.set(
      "select",
      "id,display_name,publication_year,doi,cited_by_count,authorships,primary_location"
    );

    const response = await fetch(openAlexUrl.toString());

    if (!response.ok) {
      throw new Error("OpenAlex request failed.");
    }

    const data = await response.json();

    const papers = (data.results as OpenAlexWork[]).map((paper) => ({
      id: paper.id,
      title: paper.display_name,
      year: paper.publication_year,
      doi: paper.doi,
      citations: paper.cited_by_count,
      authors:
        paper.authorships?.map(
          (item) => item.author.display_name
        ) ?? [],
      url: paper.primary_location?.landing_page_url ?? null,
    }));

    return Response.json({
      total: data.meta.count,
      papers,
    });
  } catch (error) {
    console.error("OpenAlex API error:", error);

    return Response.json(
      { error: "Unable to search research papers right now." },
      { status: 500 }
    );
  }
}