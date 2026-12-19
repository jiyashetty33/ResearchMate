
import type { ResearchPaper, PaperAnalysis } from "../context/ResearchContext";

export const mockPapers: ResearchPaper[] = [
  {
    id: 1,
    title: "Artificial Intelligence in Healthcare: A Review",
    authors: ["John Smith", "Sarah Lee"],
    year: 2024,
    abstract:
      "This paper explores how artificial intelligence improves disease diagnosis, medical image analysis, and patient care.",
  },
  {
    id: 2,
    title: "Machine Learning Approaches for Network Optimization",
    authors: ["David Kumar", "Anita Rao"],
    year: 2023,
    abstract:
      "This research investigates machine learning techniques for predicting network congestion and improving connectivity.",
  },
  {
    id: 3,
    title: "Deep Learning for Image Classification",
    authors: ["Michael Chen", "Priya Sharma"],
    year: 2025,
    abstract:
      "This paper studies deep learning models for accurate image classification using convolutional neural networks.",
  },
];

export const mockAnalyses: Record<number, PaperAnalysis> = {
  1: {
    problemStatement:
      "Traditional healthcare diagnosis can be time-consuming and may involve human errors.",
    objectives: [
      "Study AI applications in healthcare.",
      "Improve diagnostic accuracy.",
      "Explore medical image analysis.",
    ],
    methodology:
      "Review of existing AI models and healthcare applications.",
    keyFindings: [
      "AI can support early disease detection.",
      "Machine learning improves image analysis.",
      "AI can assist healthcare professionals.",
    ],
    conclusion:
      "Artificial intelligence has significant potential to improve healthcare services.",
  },

  2: {
    problemStatement:
      "Increasing network traffic can cause congestion and reduce connectivity quality.",
    objectives: [
      "Study network congestion prediction.",
      "Explore machine learning algorithms.",
      "Improve network resource allocation.",
    ],
    methodology:
      "Analysis of network traffic data using machine learning techniques.",
    keyFindings: [
      "Machine learning can predict traffic patterns.",
      "Early congestion detection improves network management.",
      "Resource allocation can be optimized.",
    ],
    conclusion:
      "Machine learning provides useful techniques for intelligent network optimization.",
  },

  3: {
    problemStatement:
      "Traditional image classification methods may struggle with complex image features.",
    objectives: [
      "Study deep learning techniques.",
      "Improve image classification accuracy.",
      "Evaluate convolutional neural networks.",
    ],
    methodology:
      "Use of convolutional neural networks to extract image features and classify images.",
    keyFindings: [
      "CNNs automatically learn image features.",
      "Deep learning supports complex image classification.",
      "Model performance depends on training data.",
    ],
    conclusion:
      "Deep learning is an effective approach for image classification tasks.",
  },
};
