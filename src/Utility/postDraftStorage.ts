import { sameValues, type PostFormValues } from './postForm';

export type StoredDraft = { values: PostFormValues; savedAt: number };

const keyFor = (postId: string | null) => `blogEditorDraft:${postId ?? 'new'}`;

const isStoredDraft = (value: unknown): value is StoredDraft => {
  if (typeof value !== 'object' || value === null) return false;
  const { values, savedAt } = value as Record<string, unknown>;
  if (typeof savedAt !== 'number' || typeof values !== 'object' || values === null) return false;
  const fields = values as Record<string, unknown>;
  return (
    typeof fields.title === 'string' &&
    typeof fields.summary === 'string' &&
    typeof fields.tagsText === 'string' &&
    typeof fields.body === 'string' &&
    (fields.category === '' || fields.category === 'bread' || fields.category === 'tech')
  );
};

export const readStoredDraft = (postId: string | null): StoredDraft | null => {
  try {
    const raw = localStorage.getItem(keyFor(postId));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isStoredDraft(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const writeStoredDraft = (postId: string | null, values: PostFormValues, now: number = Date.now()): void => {
  try {
    localStorage.setItem(keyFor(postId), JSON.stringify({ values, savedAt: now }));
  } catch {
    return;
  }
};

export const clearStoredDraft = (postId: string | null): void => {
  try {
    localStorage.removeItem(keyFor(postId));
  } catch {
    return;
  }
};

export const shouldOfferRestore = (
  stored: StoredDraft | null,
  serverUpdatedAt: string | null,
  baseline: PostFormValues,
): stored is StoredDraft => {
  if (stored === null || sameValues(stored.values, baseline)) return false;
  return serverUpdatedAt === null || stored.savedAt > Date.parse(serverUpdatedAt);
};
