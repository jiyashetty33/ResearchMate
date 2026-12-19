export const paper = {
  title: "A Lightweight Transformer Framework for Early Crop Disease Detection",
  authors: ["Maya Chen", "Arjun Patel", "Sofia Ramirez"],
  journal: "Journal of Applied Machine Learning",
  year: "2024",
  category: "Agricultural AI",
  readingTime: "8 min read",
  sampleFile: "crop-disease-detection-study.pdf",
  abstract:
    "This study introduces a compact vision-transformer model designed to identify common crop diseases from leaf images. The researchers evaluate the approach on a curated collection of healthy and diseased plant samples and compare its performance with established convolutional neural networks. Results suggest that careful model design can balance classification quality with the lower computing requirements needed for use on resource-constrained devices.",
  problem:
    "Many existing plant-disease recognition systems rely on large models and high-quality image capture conditions. This can make them difficult to use in the field, where farmers may have limited access to fast internet, powerful devices, or specialist guidance.",
  objectives: [
    "Design a compact model that can classify common crop-leaf diseases.",
    "Compare its accuracy and size with selected image-classification baselines.",
    "Explore whether the approach is practical for use on low-resource devices.",
  ],
  methodology:
    "The team trained a small vision transformer on a labelled collection of leaf images, applying image augmentation to improve robustness. They measured classification performance and model size, then compared the results with two convolutional baselines under the same test split.",
  findings: [
    "The compact transformer performed competitively with the tested baselines on the study dataset.",
    "Image augmentation improved results when lighting and backgrounds varied.",
    "The smaller model footprint points to potential use on devices with limited computing power.",
  ],
  conclusion:
    "The results indicate that lightweight transformer models are a promising direction for accessible crop-disease screening. The authors note that broader field testing and more diverse image collections are needed before drawing conclusions about real-world performance.",
  questions: [
    "What is the main objective of this research paper?",
    "Explain the methodology simply.",
    "What are the key findings?",
    "What is the research gap?",
  ],
};

export const sampleAnswers = [
  {
    match: ["objective", "aim", "goal"],
    answer:
      "The main objective is to build a compact image-recognition model that can identify common crop diseases from leaf photos. The team also checks how its performance and size compare with other approaches, especially for devices with limited computing power.",
  },
  {
    match: ["method", "approach", "how did", "how do"],
    answer:
      "In simple terms, the researchers showed labelled leaf images to a small vision-transformer model so it could learn patterns linked to different diseases. They varied the training images to make the model more robust, then compared its test results and size with two other models.",
  },
  {
    match: ["finding", "result", "discover"],
    answer:
      "The compact model performed competitively on the study dataset, and varied training images helped when lighting or backgrounds changed. Its smaller size may make it easier to run on less powerful devices. These are dataset results, so they do not yet prove performance in everyday farm conditions.",
  },
  {
    match: ["gap", "limitation", "future"],
    answer:
      "A key gap is real-world validation. The paper calls for testing across more crops, regions, lighting conditions, and field images before concluding that the approach is reliable for practical farm use.",
  },
];

export function getMockAnswer(question: string) {
  const normalized = question.toLowerCase();
  const matchingAnswer = sampleAnswers.find((item) =>
    item.match.some((term) => normalized.includes(term)),
  );

  return (
    matchingAnswer?.answer ??
    "Based on the sample analysis, this paper explores a compact transformer for recognizing crop diseases from leaf images. Try asking about its objective, methodology, key findings, or research gap for a more focused explanation."
  );
}
