
"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

export interface ResearchPaper {
  id: number;
  title: string;
  authors: string[];
  year: number;
  abstract: string;
}

export interface PaperAnalysis {
  problemStatement: string;
  objectives: string[];
  methodology: string;
  keyFindings: string[];
  conclusion: string;
}

export interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
}

interface ResearchContextType {
  uploadedFileName: string | null;
  setUploadedFileName: (name: string | null) => void;

  selectedPaper: ResearchPaper | null;
  setSelectedPaper: (paper: ResearchPaper | null) => void;

  analysis: PaperAnalysis | null;
  setAnalysis: (data: PaperAnalysis | null) => void;

  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  clearChat: () => void;
}

const ResearchContext = createContext<ResearchContextType | undefined>(
  undefined
);

export function ResearchProvider({ children }: { children: ReactNode }) {
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [selectedPaper, setSelectedPaper] = useState<ResearchPaper | null>(null);
  const [analysis, setAnalysis] = useState<PaperAnalysis | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const addMessage = (message: ChatMessage) => {
    setMessages((previous) => [...previous, message]);
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <ResearchContext.Provider
      value={{
        uploadedFileName,
        setUploadedFileName,
        selectedPaper,
        setSelectedPaper,
        analysis,
        setAnalysis,
        messages,
        addMessage,
        clearChat,
      }}
    >
      {children}
    </ResearchContext.Provider>
  );
}

export function useResearch() {
  const context = useContext(ResearchContext);

  if (!context) {
    throw new Error("useResearch must be used inside ResearchProvider");
  }

  return context;
}
