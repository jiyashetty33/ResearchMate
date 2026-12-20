
import {
  ref,
  push,
  set,
  get,
  update,
  remove,
} from "firebase/database";

import { auth, database } from "@/lib/firebase";
import { deletePaperContent } from "@/lib/paper-content";

export interface ResearchPaper {
  id: string;
  title: string;
  fileName: string;
  createdAt: number;
  updatedAt: number;
  lastAnalyzedAt?: number;
}

function getUserId(): string {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("You must be logged in to manage research papers.");
  }

  return user.uid;
}

// CREATE: Save a research paper
export async function createPaper(
  title: string,
  fileName: string
): Promise<string> {
  const uid = getUserId();

  const papersRef = ref(database, `users/${uid}/papers`);
  const newPaperRef = push(papersRef);

  const paper: ResearchPaper = {
    id: newPaperRef.key!,
    title,
    fileName,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  await set(newPaperRef, paper);

  return paper.id;
}

// READ: Get all research papers
export async function getPapers(): Promise<ResearchPaper[]> {
  const uid = getUserId();

  const papersRef = ref(database, `users/${uid}/papers`);
  const snapshot = await get(papersRef);

  if (!snapshot.exists()) {
    return [];
  }

  return Object.values(snapshot.val()) as ResearchPaper[];
}

export async function getPaper(
  paperId: string
): Promise<ResearchPaper | null> {
  const uid = getUserId();
  const snapshot = await get(ref(database, `users/${uid}/papers/${paperId}`));

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val() as ResearchPaper;
}

// UPDATE: Update a research paper
export async function updatePaper(
  paperId: string,
  changes: Partial<
    Pick<ResearchPaper, "title" | "fileName" | "lastAnalyzedAt">
  >
): Promise<void> {
  const uid = getUserId();

  const paperRef = ref(database, `users/${uid}/papers/${paperId}`);

  await update(paperRef, {
    ...changes,
    updatedAt: Date.now(),
  });
}

// DELETE: Delete a research paper
export async function deletePaper(paperId: string): Promise<void> {
  const uid = getUserId();

  const paperRef = ref(database, `users/${uid}/papers/${paperId}`);

  await deletePaperContent(uid, paperId);
  await remove(paperRef);
}

export async function deletePaperRecord(paperId: string): Promise<void> {
  const uid = getUserId();
  await remove(ref(database, `users/${uid}/papers/${paperId}`));
}
