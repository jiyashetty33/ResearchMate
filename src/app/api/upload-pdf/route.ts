import "pdf-parse/worker";
import { PDFParse } from "pdf-parse";
import { getAuthenticatedUserId } from "@/lib/server-auth";

export async function POST(request: Request) {
  let parser: PDFParse | undefined;

  try {
    const userId = await getAuthenticatedUserId(request);

    if (!userId) {
      return Response.json({ error: "Please sign in to upload a paper." }, { status: 401 });
    }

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
        { error: "PDF must be 10 MB or smaller." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!buffer.subarray(0, 1024).includes(Buffer.from("%PDF-"))) {
      return Response.json(
        { error: "The selected file is not a valid PDF document." },
        { status: 400 }
      );
    }

    parser = new PDFParse({
      data: new Uint8Array(buffer),
    });

    const result = await parser.getText();
    const extractedText = result.text?.trim() || "";

    if (!extractedText) {
      return Response.json(
        {
          error:
            "No selectable text was found. This PDF may be scanned or image-based; OCR is required before it can be analysed.",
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

    if (
      error instanceof Error &&
      /invalid pdf structure|missing pdf|format error/i.test(error.message)
    ) {
      return Response.json(
        { error: "The PDF is damaged or could not be read. Please choose another PDF." },
        { status: 422 }
      );
    }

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
