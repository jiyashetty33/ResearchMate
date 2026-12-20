import type {
  ResearchAnalysis,
  StoredPaperContent,
} from "@/lib/research-types";

const DATABASE_NAME = "researchmate-content";
const STORE_NAME = "papers";
const DATABASE_VERSION = 1;

function getKey(userId: string, paperId: string) {
  return `${userId}:${paperId}`;
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("This browser does not support local paper storage.")
    );
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME, { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Unable to open local paper storage."));
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    const request = operation(transaction.objectStore(STORE_NAME));
    let result: T;
    let requestError: DOMException | null = null;

    request.onsuccess = () => {
      result = request.result;
    };
    request.onerror = () => {
      requestError = request.error;
    };
    transaction.oncomplete = () => {
      database.close();
      if (requestError) {
        reject(requestError);
      } else {
        resolve(result);
      }
    };
    transaction.onerror = () => {
      database.close();
      reject(
        transaction.error ??
          requestError ??
          new Error("Unable to access local paper storage.")
      );
    };
    transaction.onabort = () => {
      database.close();
      reject(
        transaction.error ??
          requestError ??
          new Error("Local paper storage was interrupted.")
      );
    };
  });
}

export async function getPaperContent(
  userId: string,
  paperId: string
): Promise<StoredPaperContent | undefined> {
  return withStore("readonly", (store) =>
    store.get(getKey(userId, paperId))
  );
}

export async function savePaperContent(
  userId: string,
  paperId: string,
  content: Pick<StoredPaperContent, "fileName" | "text"> & {
    truncated?: boolean;
  }
): Promise<void> {
  const record: StoredPaperContent = {
    key: getKey(userId, paperId),
    userId,
    paperId,
    ...content,
    updatedAt: Date.now(),
  };

  await withStore("readwrite", (store) => store.put(record));
}

export async function savePaperAnalysis(
  userId: string,
  paperId: string,
  analysis: ResearchAnalysis
): Promise<void> {
  const existing = await getPaperContent(userId, paperId);

  if (!existing) {
    throw new Error("The paper needs to be uploaded again before saving analysis.");
  }

  await withStore("readwrite", (store) =>
    store.put({ ...existing, analysis, updatedAt: Date.now() })
  );
}

export async function savePaperChatHistory(
  userId: string,
  paperId: string,
  chatHistory: StoredPaperContent["chatHistory"]
): Promise<void> {
  const existing = await getPaperContent(userId, paperId);

  if (!existing) {
    throw new Error("The paper needs to be uploaded again before saving chat.");
  }

  await withStore("readwrite", (store) =>
    store.put({ ...existing, chatHistory, updatedAt: Date.now() })
  );
}

export async function savePaperResource(
  userId: string,
  paperId: string,
  resourceKey: string,
  resource: unknown
): Promise<void> {
  const existing = await getPaperContent(userId, paperId);

  if (!existing) {
    throw new Error("The paper needs to be uploaded again before saving materials.");
  }

  await withStore("readwrite", (store) =>
    store.put({
      ...existing,
      resources: { ...existing.resources, [resourceKey]: resource },
      updatedAt: Date.now(),
    })
  );
}

export async function deletePaperContent(
  userId: string,
  paperId: string
): Promise<void> {
  await withStore("readwrite", (store) =>
    store.delete(getKey(userId, paperId))
  );
}
