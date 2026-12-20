import { geminiModel } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const question = body.question;

    if (!question || typeof question !== "string" || !question.trim()) {
      return Response.json(
        { error: "Please enter a valid question." },
        { status: 400 }
      );
    }

    const response = await geminiModel.invoke(question.trim());

    return Response.json({
      answer: response.content,
    });
  } catch (error) {
    console.error("Chat API error:", error);

    return Response.json(
      { error: "Something went wrong while generating the response." },
      { status: 500 }
    );
  }
}