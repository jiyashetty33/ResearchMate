import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  WidthType,
} from "docx";
import {
  ApiRequestError,
  getAuthenticatedUserId,
  readJsonObject,
} from "@/lib/server-auth";
import {
  isExternalLiteratureSource,
  isLiteratureSurvey,
  type ExternalLiteratureSource,
  type LiteratureEntry,
} from "@/lib/research-types";

function cell(text: string) {
  return new TableCell({
    children: [new Paragraph({ text })],
  });
}

function row(values: string[]) {
  return new TableRow({ children: values.map(cell) });
}

function notesForSource(
  source: ExternalLiteratureSource,
  entries: LiteratureEntry[]
) {
  return entries.find((entry) => entry.sourceId === source.sourceId);
}

export async function POST(request: Request) {
  try {
    if (!(await getAuthenticatedUserId(request))) {
      return Response.json({ error: "Please sign in to export the literature survey." }, { status: 401 });
    }

    const body = await readJsonObject(request);
    if (
      !isLiteratureSurvey(body.survey) ||
      !Array.isArray(body.sources) ||
      !body.sources.every(isExternalLiteratureSource)
    ) {
      return Response.json({ error: "The literature survey data is invalid." }, { status: 400 });
    }

    const survey = body.survey;
    const sources = body.sources;
    const tableRows = [
      row(["Research source", "Problem and methodology", "Findings", "Limitations and gap"]),
      row([
        `${survey.uploadedPaper.title}\n${survey.uploadedPaper.authors.join(", ") || "Authors not stated"} (${survey.uploadedPaper.publicationYear})`,
        `${survey.uploadedPaper.researchProblem}\n${survey.uploadedPaper.methodology}`,
        survey.uploadedPaper.majorFindings,
        `${survey.uploadedPaper.limitations}\n${survey.uploadedPaper.researchGap}`,
      ]),
      ...sources.map((source) => {
        const entry = notesForSource(source, survey.externalStudies);
        return row([
          `${source.title}\n${source.authors.join(", ") || "Authors not indexed"} (${source.publicationYear ?? "Year not indexed"})\n${source.url ?? "No link indexed"}`,
          entry
            ? `${entry.researchProblem}\n${entry.methodology}\nTechnologies: ${entry.technologiesUsed.join(", ")}`
            : "Not available in the indexed abstract.",
          entry?.majorFindings ?? "Not available in the indexed abstract.",
          entry
            ? `${entry.limitations}\n${entry.researchGap}`
            : "Not available in the indexed abstract.",
        ]);
      }),
    ];

    const document = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              text: "AI Literature Survey",
              heading: HeadingLevel.TITLE,
            }),
            new Paragraph({ text: `Research topic: ${survey.topic}` }),
            new Paragraph({
              text: "Uploaded Paper",
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: `Title: ${survey.uploadedPaper.title}` }),
            new Paragraph({
              text: `Authors: ${survey.uploadedPaper.authors.join(", ") || "Not stated in the uploaded paper."}`,
            }),
            new Paragraph({
              text: `Publication year: ${survey.uploadedPaper.publicationYear}`,
            }),
            new Paragraph({
              text: `Research problem: ${survey.uploadedPaper.researchProblem}`,
            }),
            new Paragraph({
              text: `Methodology: ${survey.uploadedPaper.methodology}`,
            }),
            new Paragraph({
              text: `Technologies used: ${survey.uploadedPaper.technologiesUsed.join(", ") || "Not stated in the uploaded paper."}`,
            }),
            new Paragraph({
              text: `Major findings: ${survey.uploadedPaper.majorFindings}`,
            }),
            new Paragraph({
              text: `Limitations: ${survey.uploadedPaper.limitations}`,
            }),
            new Paragraph({
              text: `Research gap: ${survey.uploadedPaper.researchGap}`,
            }),
            new Paragraph({
              text: "Comparative Literature Survey",
              heading: HeadingLevel.HEADING_1,
            }),
            new Table({
              rows: tableRows,
              width: { size: 100, type: WidthType.PERCENTAGE },
              columnWidths: [1800, 3000, 2300, 2300],
            }),
            new Paragraph({
              text: "Existing Research Approaches",
              heading: HeadingLevel.HEADING_1,
            }),
            ...survey.existingResearchApproaches.map(
              (item) => new Paragraph({ text: item, bullet: { level: 0 } })
            ),
            new Paragraph({
              text: "Common Limitations",
              heading: HeadingLevel.HEADING_1,
            }),
            ...survey.commonLimitations.map(
              (item) => new Paragraph({ text: item, bullet: { level: 0 } })
            ),
            new Paragraph({
              text: "Identified Research Gaps",
              heading: HeadingLevel.HEADING_1,
            }),
            ...survey.identifiedResearchGaps.map(
              (item) => new Paragraph({ text: item, bullet: { level: 0 } })
            ),
            new Paragraph({
              text: "Potential Future Research Directions",
              heading: HeadingLevel.HEADING_1,
            }),
            ...survey.futureResearchDirections.map(
              (item) => new Paragraph({ text: item, bullet: { level: 0 } })
            ),
            new Paragraph({
              text: "Verified External Sources (OpenAlex)",
              heading: HeadingLevel.HEADING_1,
            }),
            ...sources.map(
              (source) =>
                new Paragraph({
                  text: `${source.title} — ${source.authors.join(", ") || "Authors not indexed"} (${source.publicationYear ?? "Year not indexed"}). ${source.url ?? "No URL indexed"}`,
                })
            ),
          ],
        },
      ],
    });
    const buffer = await Packer.toBuffer(document);

    const responseBytes = new Uint8Array(buffer.byteLength);
    responseBytes.set(buffer);

    return new Response(responseBytes.buffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": 'attachment; filename="researchmate-literature-survey.docx"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("Literature export error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Document export failed." },
      { status: 500 }
    );
  }
}
