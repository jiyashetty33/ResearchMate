
import type { ChatMessage } from "../context/ResearchContext";

export const mockChatMessages: ChatMessage[] = [
  {
    id: 1,
    role: "assistant",
    content:
      "Hello! I'm ResearchMate AI. Ask me anything about your research paper.",
  },
];

export const mockAIResponses: Record<string, string> = {
  summary:
    "This paper discusses the use of artificial intelligence to solve real-world problems through data analysis and intelligent decision-making.",

  methodology:
    "The methodology involves collecting data, preprocessing it, applying suitable algorithms, and evaluating the results.",

  objectives:
    "The main objectives are to identify the research problem, explore existing solutions, develop an approach, and evaluate its performance.",

  conclusion:
    "The research concludes that intelligent computational techniques can improve accuracy, efficiency, and decision-making.",

  default:
    "That's a great question! Based on the sample research paper, this topic focuses on improving performance using modern computational techniques.",
};

export function getMockAIResponse(question: string): string {
  const query = question.toLowerCase();

  if (query.includes("summary") || query.includes("summarize")) {
    return mockAIResponses.summary;
  }

  if (query.includes("methodology") || query.includes("method")) {
    return mockAIResponses.methodology;
  }

  if (query.includes("objective") || query.includes("aim")) {
    return mockAIResponses.objectives;
  }

  if (query.includes("conclusion")) {
    return mockAIResponses.conclusion;
  }

  return mockAIResponses.default;
}
