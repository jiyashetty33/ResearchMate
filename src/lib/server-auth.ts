import { firebaseConfig } from "@/lib/firebase-config";

interface FirebaseLookupResponse {
  users?: Array<{ localId?: string }>;
}

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 413
  ) {
    super(message);
  }
}

export async function readJsonObject(
  request: Request,
  maxBytes = 500_000
): Promise<Record<string, unknown>> {
  const contentLength = Number(request.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new ApiRequestError("The request body is too large.", 413);
  }

  if (!request.body) {
    throw new ApiRequestError("A JSON request body is required.", 400);
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel();
      throw new ApiRequestError("The request body is too large.", 413);
    }

    chunks.push(value);
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new ApiRequestError("The request body must be valid JSON.", 400);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ApiRequestError("The request body must be a JSON object.", 400);
  }

  return parsed as Record<string, unknown>;
}

export async function getAuthenticatedUserId(
  request: Request
): Promise<string | null> {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return null;
  }

  let response: Response;

  try {
    response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: match[1] }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      }
    );
  } catch {
    throw new Error("Unable to verify your sign-in right now. Please retry.");
  }

  if (response.status === 400 || response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to verify your sign-in right now. Please retry.");
  }

  const result = (await response.json()) as FirebaseLookupResponse;
  return result.users?.[0]?.localId ?? null;
}
