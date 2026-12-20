"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getPaper } from "@/lib/papers";
import { getPaperContent } from "@/lib/paper-content";
import type { ResearchPaper } from "@/lib/papers";
import type { StoredPaperContent } from "@/lib/research-types";

export type PaperWorkspaceState =
  | { status: "loading"; paperId: string | null }
  | { status: "missing"; paperId: string | null; message: string }
  | { status: "error"; paperId: string | null; message: string }
  | {
      status: "ready";
      paperId: string;
      userId: string;
      paper: ResearchPaper;
      content: StoredPaperContent;
    };

export function usePaperWorkspace(): PaperWorkspaceState {
  const searchParams = useSearchParams();
  const requestedPaperId = searchParams.get("paperId");
  const { user } = useAuth();
  const [state, setState] = useState<PaperWorkspaceState>({
    status: "loading",
    paperId: null,
  });

  useEffect(() => {
    if (!user) return;
    const userId = user.uid;
    let cancelled = false;

    void Promise.resolve().then(async () => {
      if (cancelled) return;
      if (!requestedPaperId) {
        setState({
          status: "missing",
          paperId: null,
          message: "Choose a saved paper from your dashboard to use this tool.",
        });
        return;
      }

      try {
        const [paper, content] = await Promise.all([
          getPaper(requestedPaperId),
          getPaperContent(userId, requestedPaperId),
        ]);

        if (cancelled) return;
        if (!paper) {
          setState({
            status: "missing",
            paperId: requestedPaperId,
            message: "This paper is no longer in your library.",
          });
          return;
        }

        if (!content?.text) {
          setState({
            status: "missing",
            paperId: requestedPaperId,
            message:
              "The extracted PDF text is not available in this browser. Upload the paper again to use this tool.",
          });
          return;
        }

        setState({
          status: "ready",
          paperId: requestedPaperId,
          userId,
          paper,
          content,
        });
      } catch (error) {
        if (!cancelled) {
          setState({
            status: "error",
            paperId: requestedPaperId,
            message:
              error instanceof Error ? error.message : "Unable to load this paper.",
          });
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [requestedPaperId, user]);

  if (state.paperId !== requestedPaperId) {
    return { status: "loading", paperId: requestedPaperId };
  }

  return state;
}
