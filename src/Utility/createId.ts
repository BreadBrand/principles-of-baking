// crypto.randomUUID only exists in secure contexts (https or localhost), so
// the app crashed when served over plain http, e.g. the dev server on a phone.
export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
