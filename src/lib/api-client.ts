"use client";

import { auth } from "@/lib/firebase";

export async function authenticatedFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in again to continue.");
  }

  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);

  return fetch(input, { ...init, headers });
}

export async function downloadAuthenticatedFile(
  endpoint: string,
  payload: unknown,
  fileName: string,
  expectedContentType: string
): Promise<void> {
  const response = await authenticatedFetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const result: unknown = await response.json();
    const message =
      result && typeof result === "object" && "error" in result
        ? result.error
        : undefined;
    throw new Error(
      typeof message === "string" ? message : "File export failed."
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith(expectedContentType)) {
    throw new Error("The export service returned an unexpected file type.");
  }

  const blob = await response.blob();
  if (blob.size === 0) {
    throw new Error("The export service returned an empty file.");
  }

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
}
