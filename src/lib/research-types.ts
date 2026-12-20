export interface ResearchAnalysis {
  paperTitle: string;
  abstract: string;
  introduction: string;
  problemStatement: string;
  researchObjectives: string[];
  existingSystem: string;
  proposedSystem: string;
  methodology: string;
  technologiesUsed: string[];
  systemArchitecture: string;
  experimentalSetup: string;
  resultsAndFindings: string[];
  advantages: string[];
  limitations: string[];
  researchGap: string;
  futureScope: string[];
  conclusion: string;
}

export interface StoredChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
}

export interface StoredPaperContent {
  key: string;
  userId: string;
  paperId: string;
  fileName: string;
  text: string;
  truncated?: boolean;
  analysis?: ResearchAnalysis;
  chatHistory?: StoredChatMessage[];
  resources?: Record<string, unknown>;
  updatedAt: number;
}

export interface PresentationSlide {
  title: string;
  bullets: string[];
  diagram?: {
    caption: string;
    nodes: string[];
  };
}

export interface PresentationDeck {
  title: string;
  slides: PresentationSlide[];
}

export interface LiteratureEntry {
  sourceId: string;
  researchProblem: string;
  methodology: string;
  technologiesUsed: string[];
  majorFindings: string;
  limitations: string;
  researchGap: string;
}

export interface LiteratureSurvey {
  topic: string;
  uploadedPaper: {
    title: string;
    authors: string[];
    publicationYear: string;
    researchProblem: string;
    methodology: string;
    technologiesUsed: string[];
    majorFindings: string;
    limitations: string;
    researchGap: string;
  };
  externalStudies: LiteratureEntry[];
  existingResearchApproaches: string[];
  commonLimitations: string[];
  identifiedResearchGaps: string[];
  futureResearchDirections: string[];
}

export interface LiteratureSurveyResult {
  survey: LiteratureSurvey;
  sources: ExternalLiteratureSource[];
}

export type VivaCategory =
  | "Basic"
  | "Technical"
  | "Advanced"
  | "Examiner-style";

export interface VivaQuestion {
  category: VivaCategory;
  question: string;
  suggestedAnswer: string;
  simpleExplanation: string;
  relevantSection: string;
}

export interface VivaPreparation {
  questions: VivaQuestion[];
}

export interface VivaEvaluation {
  score: number;
  feedback: string;
  improvement: string;
  keyPoints: string[];
}

export type LearningFeature =
  | "beginner"
  | "terms"
  | "notes"
  | "mcqs"
  | "short-answers"
  | "long-answers"
  | "summary"
  | "study-guide";

export interface ExternalLiteratureSource {
  sourceId: string;
  title: string;
  authors: string[];
  publicationYear: number | null;
  url: string | null;
  abstract: string;
}

export function isResearchAnalysis(value: unknown): value is ResearchAnalysis {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;
  const stringFields = [
    "paperTitle",
    "abstract",
    "introduction",
    "problemStatement",
    "existingSystem",
    "proposedSystem",
    "methodology",
    "systemArchitecture",
    "experimentalSetup",
    "researchGap",
    "conclusion",
  ];
  const arrayFields = [
    "researchObjectives",
    "technologiesUsed",
    "resultsAndFindings",
    "advantages",
    "limitations",
    "futureScope",
  ];

  return (
    stringFields.every(
      (field) =>
        typeof record[field] === "string" &&
        record[field].trim().length > 0
    ) &&
    arrayFields.every(
      (field) =>
        Array.isArray(record[field]) &&
        record[field].length > 0 &&
        record[field].every(
          (item) => typeof item === "string" && item.trim().length > 0
        )
    )
  );
}

export function isPresentationDeck(value: unknown): value is PresentationDeck {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;

  return (
    typeof record.title === "string" &&
    record.title.length <= 500 &&
    Array.isArray(record.slides) &&
    record.slides.length === 14 &&
    record.slides.every((slide) => {
      if (!slide || typeof slide !== "object") return false;
      const item = slide as Record<string, unknown>;
      let validDiagram = item.diagram === undefined;

      if (item.diagram && typeof item.diagram === "object") {
        const diagram = item.diagram as Record<string, unknown>;
        const nodes = diagram.nodes;
        validDiagram =
          typeof diagram.caption === "string" &&
          diagram.caption.length <= 250 &&
          Array.isArray(nodes) &&
          nodes.length >= 2 &&
          nodes.length <= 6 &&
          nodes.every((node: unknown) => typeof node === "string");
      }

      return typeof item.title === "string" &&
        item.title.length <= 120 &&
        Array.isArray(item.bullets) &&
        item.bullets.length >= 1 &&
        item.bullets.length <= 7 &&
        item.bullets.every(
          (bullet) => typeof bullet === "string" && bullet.length <= 500
        ) &&
        validDiagram;
    })
  );
}

export function isLiteratureSurvey(value: unknown): value is LiteratureSurvey {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  const paper = record.uploadedPaper;
  const isStringArray = (item: unknown) =>
    Array.isArray(item) && item.every((entry) => typeof entry === "string");

  return (
    typeof record.topic === "string" &&
    !!paper &&
    typeof paper === "object" &&
    typeof (paper as Record<string, unknown>).title === "string" &&
    typeof (paper as Record<string, unknown>).publicationYear === "string" &&
    typeof (paper as Record<string, unknown>).researchProblem === "string" &&
    typeof (paper as Record<string, unknown>).methodology === "string" &&
    typeof (paper as Record<string, unknown>).majorFindings === "string" &&
    typeof (paper as Record<string, unknown>).limitations === "string" &&
    typeof (paper as Record<string, unknown>).researchGap === "string" &&
    isStringArray((paper as Record<string, unknown>).authors) &&
    isStringArray((paper as Record<string, unknown>).technologiesUsed) &&
    Array.isArray(record.externalStudies) &&
    record.externalStudies.every((entry) => {
      if (!entry || typeof entry !== "object") return false;
      const item = entry as Record<string, unknown>;
      return (
        typeof item.sourceId === "string" &&
        typeof item.researchProblem === "string" &&
        typeof item.methodology === "string" &&
        typeof item.majorFindings === "string" &&
        typeof item.limitations === "string" &&
        typeof item.researchGap === "string" &&
        isStringArray(item.technologiesUsed)
      );
    }) &&
    isStringArray(record.existingResearchApproaches) &&
    isStringArray(record.commonLimitations) &&
    isStringArray(record.identifiedResearchGaps) &&
    isStringArray(record.futureResearchDirections)
  );
}

export function isExternalLiteratureSource(
  value: unknown
): value is ExternalLiteratureSource {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;

  return (
    typeof record.sourceId === "string" &&
    typeof record.title === "string" &&
    Array.isArray(record.authors) &&
    record.authors.every((author) => typeof author === "string") &&
    (typeof record.publicationYear === "number" ||
      record.publicationYear === null) &&
    (typeof record.url === "string" || record.url === null) &&
    typeof record.abstract === "string"
  );
}

export function isVivaPreparation(value: unknown): value is VivaPreparation {
  if (!value || typeof value !== "object") return false;
  const questions = (value as Record<string, unknown>).questions;
  const categories: VivaCategory[] = ["Basic", "Technical", "Advanced", "Examiner-style"];

  return (
    Array.isArray(questions) &&
    questions.length >= 12 &&
    questions.length <= 40 &&
    categories.every(
      (category) =>
        questions.filter(
          (question) =>
            question &&
            typeof question === "object" &&
            (question as Record<string, unknown>).category === category
        ).length >= 3
    ) &&
    questions.every((question) => {
      if (!question || typeof question !== "object") return false;
      const item = question as Record<string, unknown>;
      return (
        categories.includes(item.category as VivaCategory) &&
        typeof item.question === "string" &&
        item.question.length <= 2_000 &&
        typeof item.suggestedAnswer === "string" &&
        item.suggestedAnswer.length <= 5_000 &&
        typeof item.simpleExplanation === "string" &&
        item.simpleExplanation.length <= 2_000 &&
        typeof item.relevantSection === "string" &&
        item.relevantSection.length <= 250
      );
    })
  );
}

export function isVivaEvaluation(value: unknown): value is VivaEvaluation {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;

  return (
    typeof record.score === "number" &&
    record.score >= 0 &&
    record.score <= 5 &&
    typeof record.feedback === "string" &&
    typeof record.improvement === "string" &&
    Array.isArray(record.keyPoints) &&
    record.keyPoints.every((point) => typeof point === "string")
  );
}
