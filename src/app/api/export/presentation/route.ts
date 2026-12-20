import PptxGenJS from "pptxgenjs";
import {
  ApiRequestError,
  getAuthenticatedUserId,
  readJsonObject,
} from "@/lib/server-auth";
import {
  isPresentationDeck,
  type PresentationSlide,
} from "@/lib/research-types";

function addSlideContent(
  presentation: PptxGenJS,
  content: PresentationSlide,
  index: number,
  deckTitle: string
) {
  const slide = presentation.addSlide();
  slide.background = { color: "F8FAFC" };
  slide.addShape(presentation.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.16,
    line: { color: "1E3A8A", transparency: 100 },
    fill: { color: "1E3A8A" },
  });
  slide.addText(`${String(index + 1).padStart(2, "0")} / 14`, {
    x: 0.65,
    y: 0.48,
    w: 1.2,
    h: 0.24,
    fontFace: "Aptos",
    fontSize: 11,
    bold: true,
    color: "0F766E",
  });
  slide.addText(content.title, {
    x: 0.65,
    y: 0.9,
    w: 12,
    h: 0.62,
    fontFace: "Aptos Display",
    fontSize: 26,
    bold: true,
    color: "1E3A8A",
    breakLine: false,
    fit: "shrink",
  });

  if (index === 0) {
    slide.addText(deckTitle, {
      x: 0.75,
      y: 2.2,
      w: 11.6,
      h: 1.1,
      fontFace: "Aptos Display",
      fontSize: 30,
      bold: true,
      color: "0F172A",
      align: "center",
      valign: "middle",
      fit: "shrink",
    });
  }

  const bulletText = content.bullets.map((bullet) => `•  ${bullet}`).join("\n");
  slide.addText(bulletText, {
    x: 0.85,
    y: index === 0 ? 3.8 : 1.9,
    w: 11.55,
    h: content.diagram ? 1.25 : index === 0 ? 2.45 : 4.65,
    fontFace: "Aptos",
    fontSize: 19,
    color: "334155",
    breakLine: false,
    paraSpaceAfter: 12,
    valign: "middle",
    fit: "shrink",
    margin: 0.08,
  });

  if (content.diagram && content.diagram.nodes.length > 1) {
    const nodeWidth = Math.min(2.15, 11.6 / content.diagram.nodes.length - 0.3);
    const gap = content.diagram.nodes.length > 1
      ? (11.6 - nodeWidth * content.diagram.nodes.length) /
        (content.diagram.nodes.length - 1)
      : 0;
    const startX = (13.333 - (nodeWidth * content.diagram.nodes.length + gap * (content.diagram.nodes.length - 1))) / 2;

    content.diagram.nodes.forEach((node, nodeIndex) => {
      const x = startX + nodeIndex * (nodeWidth + gap);
      slide.addShape(presentation.ShapeType.roundRect, {
        x,
        y: 3.65,
        w: nodeWidth,
        h: 0.92,
        rectRadius: 0.08,
        fill: { color: "E0F2FE" },
        line: { color: "7DD3FC", width: 1.2 },
      });
      slide.addText(node, {
        x: x + 0.08,
        y: 3.84,
        w: nodeWidth - 0.16,
        h: 0.52,
        fontFace: "Aptos",
        fontSize: 13,
        bold: true,
        color: "0F172A",
        align: "center",
        valign: "middle",
        fit: "shrink",
      });

      if (nodeIndex < content.diagram!.nodes.length - 1) {
        slide.addShape(presentation.ShapeType.line, {
          x: x + nodeWidth,
          y: 4.11,
          w: gap,
          h: 0,
          line: { color: "0F766E", width: 1.4, endArrowType: "triangle" },
        });
      }
    });
  }

  slide.addText("ResearchMate AI", {
    x: 0.65,
    y: 7.1,
    w: 3.2,
    h: 0.2,
    fontFace: "Aptos",
    fontSize: 10,
    color: "64748B",
  });
}

export async function POST(request: Request) {
  try {
    if (!(await getAuthenticatedUserId(request))) {
      return Response.json({ error: "Please sign in to export slides." }, { status: 401 });
    }

    const body = await readJsonObject(request);
    const deck = body.deck;
    if (!isPresentationDeck(deck)) {
      return Response.json({ error: "The presentation data is invalid." }, { status: 400 });
    }

    const presentation = new PptxGenJS();
    presentation.layout = "LAYOUT_WIDE";
    presentation.author = "ResearchMate AI";
    presentation.subject = "Student research paper presentation";
    presentation.title = deck.title;
    presentation.theme = {
      headFontFace: "Aptos Display",
      bodyFontFace: "Aptos",
    };
    deck.slides.forEach((slide, index) =>
      addSlideContent(presentation, slide, index, deck.title)
    );

    const output = await presentation.write({ outputType: "nodebuffer" });
    if (!(output instanceof Uint8Array)) {
      throw new Error("The PowerPoint file could not be created.");
    }

    const responseBytes = new Uint8Array(output.byteLength);
    responseBytes.set(output);

    return new Response(responseBytes.buffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": 'attachment; filename="researchmate-presentation.pptx"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    console.error("Presentation export error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "PowerPoint export failed." },
      { status: 500 }
    );
  }
}
