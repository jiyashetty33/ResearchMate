# ResearchMate AI
### AI-Powered Research Paper Analysis and Learning Platform

## About the Project

ResearchMate AI is a web-based platform designed to help students understand academic research papers more easily.

It aims to simplify research paper learning by providing a centralized platform where students can upload research papers, explore important information, understand complex concepts, and ask questions related to the paper.

The project is inspired by existing research-assistance platforms, with an original implementation and user interface.

## Problem Statement

Students often face difficulties understanding academic research papers due to complex technical terminology, lengthy explanations, and unfamiliar research concepts.

Finding specific information and understanding the main contributions of a research paper can also be time-consuming.

ResearchMate AI aims to make the research learning process simpler, more organized, and student-friendly.

## Objectives

- Make research papers easier for students to understand.
- Provide a simple and user-friendly interface.
- Allow students to upload research paper PDFs.
- Organize research paper information for easier exploration.
- Provide a dedicated question-and-answer interface.

## Key Features

### 1. Landing Page
Introduces ResearchMate AI, its purpose, and its main features.

### 2. Student Dashboard
Provides a central place for students to access the platform.

### 3. PDF Upload
Provides an interface for selecting and uploading research paper PDF files.

### 4. Paper Analysis
Provides an interface to explore research paper information and analysis.

### 5. AI Question & Answer
Provides an interface for asking questions related to research papers.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React | UI development |
| TypeScript | Programming language |
| CSS / Tailwind CSS | Styling |
| Git | Version control |
| GitHub | Repository and collaboration |

## Project Scope

The initial Minimum Viable Product (MVP) focuses on frontend development using Next.js and React.

Mock data will be used to demonstrate the screens and user flow.

Real backend integration, PDF processing, and AI-powered responses are planned for future development and are not included in the current milestone.

## Run the Frontend

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to explore the landing page and student workspace.

To check the production build and lint the project:

```bash
npm run build
npm run lint
```

## Frontend Routes

- `/` — landing page
- `/dashboard` — student workspace and sample paper
- `/upload` — select a PDF and continue to the sample analysis
- `/analysis` — structured sample paper analysis
- `/chat` — suggested questions and mock answers

The upload interaction validates and displays a PDF filename locally. The analysis and question responses use clearly labelled mock content; no file is uploaded, parsed, or sent to an AI service.

## Project Structure

```text
ResearchMate/
├── app/
│   ├── analysis/
│   ├── chat/
│   ├── dashboard/
│   ├── upload/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── lib/
│   └── mock-data.ts
├── README.md
├── PRODUCT-ASSUMPTIONS.md
├── DESIGN-SYSTEM.md
└── package.json
```

## Team Members

This project is developed by a two-member student team.

- Team Member 1: [Enter Name]
- Team Member 2: [Enter Name]

## Current Project Status

- Product planning
- Product assumptions
- Wireframe preparation
- UI design system
- GitHub repository setup

## Future Enhancements

- Real PDF text extraction.
- AI-powered research paper summarization.
- Context-aware question answering.
- Research paper history and saved documents.
- Improved research content exploration.

---

**ResearchMate AI – Making Research Paper Learning Easier.**