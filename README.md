# ResearchMate AI

ResearchMate AI helps students understand research papers through PDF extraction, structured analysis, paper-aware chat, presentation generation, literature surveys, viva practice, and study materials.

## Features

- Firebase email/password and Google sign-in with protected student pages.
- Student dashboard and full paper library for opening, renaming, and deleting saved papers.
- PDF-only upload, limited to 10 MB, with readable-text extraction through `pdf-parse`.
- AI analysis of the uploaded paper across 17 research sections.
- Context-retrieved Gemini chat with conversation history.
- Editable 14-slide PPTX presentations and DOCX literature survey export.
- OpenAlex-indexed related research with externally verified authors, years, and links.
- Viva question bank, answer evaluation, and practice performance summary.
- Beginner explanations, technical glossary, notes, MCQs, question sets, summaries, and study guides.
- Firebase Realtime Database stores user-scoped paper metadata. Extracted text, analysis, chat history, and generated materials are kept in browser IndexedDB rather than Firebase.

## Requirements

- Node.js supported by the installed `pdf-parse` release (20.16+, 22.3+, 23+, or 24+).
- A Firebase project configured for email/password and Google sign-in.
- A Gemini API key.

Set `GOOGLE_API_KEY` in `.env.local` for server-side Gemini access. Do not expose it through a `NEXT_PUBLIC_` variable or commit `.env.local`. The Firebase web configuration in `src/lib/firebase-config.ts` is client configuration, not a server secret.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Sign in, upload a text-based PDF, and use the paper-specific analysis and learning tools. Scanned/image-only PDFs need OCR before they can be analysed; OCR is not provided by this application.

The extracted PDF text and generated learning materials are stored in the browser that uploaded the paper. If that browser's data is cleared or the student changes device, the PDF must be uploaded again. Firebase contains paper titles, filenames, and timestamps only.

The literature survey queries OpenAlex for real indexed records. External bibliographic metadata is kept distinct from AI-generated interpretation; records without an indexed abstract are identified as unavailable.

## Realtime Database security

`database.rules.json` restricts paper records to the authenticated owner and rejects unknown fields such as extracted document text. Before enabling student accounts in a deployed project, configure the Firebase CLI for the correct project and deploy the rules:

```bash
firebase deploy --only database
```

The API routes validate Firebase ID tokens before processing documents or calling Gemini. The service-account credentials are not required by these routes.

## Validation

```bash
npx tsc --noEmit
npm run lint
npm run build
```

PDF extraction is performed server-side using the installed `pdf-parse` 2.4.5 package. Next.js externalizes its worker dependencies as required by the package's Next.js troubleshooting guide.
