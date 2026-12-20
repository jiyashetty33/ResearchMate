import { ChatGoogle } from "@langchain/google/node";

if (!process.env.GOOGLE_API_KEY) {
  throw new Error("GOOGLE_API_KEY is missing from .env.local");
}

export const geminiModel = new ChatGoogle({
  model: "gemini-2.5-flash",
  temperature: 0.3,
});