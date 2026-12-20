import "pdf-parse/worker";
import { PDFParse } from "pdf-parse";

export async function POST(request: Request) {
  let parser: PDFParse | undefined;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return Response.json(
        { error: "Please upload a PDF file." },
        { status: 400 }
      );
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return Response.json(
        { error: "Only PDF files are allowed." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return Response.json(
        { error: "PDF must be smaller than 10 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    parser = new PDFParse({
      data: new Uint8Array(buffer),
    });

    const result = await parser.getText();
    const extractedText = result.text?.trim() || "";

    if (!extractedText) {
      return Response.json(
        {
          error:
            "No readable text found. This PDF may be scanned or image-based.",
        },
        { status: 422 }
      );
    }

    const maxCharacters = 80000;
    const truncated = extractedText.length > maxCharacters;

    return Response.json({
      message: "PDF text extracted successfully.",
      fileName: file.name,
      text: extractedText.slice(0, maxCharacters),
      truncated,
    });
  } catch (error) {
    console.error("PDF extraction error:", error);

    return Response.json(
      { error: "Failed to extract text from the PDF." },
      { status: 500 }
    );
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
}
