import { computeRecipeUrl } from "../Hooks/useSyncRecipeUrl";

export function buildRecipeShareUrl(origin: string, recipeId: string): string {
  return origin.replace(/\/+$/, "") + computeRecipeUrl("tab1", recipeId);
}

export type ShareData = { url: string; title?: string };

export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

type ShareNavigator = {
  share?: (data: ShareData) => Promise<void>;
  canShare?: (data: ShareData) => boolean;
  clipboard?: { writeText: (text: string) => Promise<void> };
};

export type ShareEnv = {
  navigator: ShareNavigator;
  document: Document;
};

const browserEnv = (): ShareEnv => ({ navigator: window.navigator, document: window.document });

// The share sheet exists on phones and some desktop browsers. It is missing on
// plain http, so those visitors get the copy fallback.
export function canUseWebShare(nav: ShareNavigator, data: ShareData): boolean {
  if (typeof nav.share !== "function") return false;
  return typeof nav.canShare === "function" ? nav.canShare(data) : true;
}

// Old-style copy through a selected text field. Works on plain http, where
// navigator.clipboard is undefined.
export function copyWithSelection(text: string, doc: Document): boolean {
  const field = doc.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  // 16px stops iOS from zooming in on focus; off screen so nothing flashes.
  field.style.cssText = "position:fixed;top:0;left:-9999px;font-size:16px;opacity:0;";
  // select() can move focus to the field; put it back on the button after.
  const previousFocus = doc.activeElement as HTMLElement | null;
  doc.body.appendChild(field);
  try {
    field.select();
    field.setSelectionRange(0, text.length);
    return doc.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus?.();
  }
}

export async function copyText(text: string, env: ShareEnv = browserEnv()): Promise<boolean> {
  if (env.navigator.clipboard?.writeText) {
    try {
      await env.navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission denied or not focused: try the selection fallback.
    }
  }
  return copyWithSelection(text, env.document);
}

export async function shareOrCopyLink(data: ShareData, env: ShareEnv = browserEnv()): Promise<ShareOutcome> {
  if (canUseWebShare(env.navigator, data)) {
    try {
      await env.navigator.share!(data);
      return "shared";
    } catch (err) {
      // The person closed the share sheet: not an error, do nothing.
      // Check the name only: DOMException is not an Error subclass everywhere.
      if ((err as { name?: unknown } | null)?.name === "AbortError") return "cancelled";
      // Any other failure (e.g. NotAllowedError) falls through to copying.
    }
  }
  return (await copyText(data.url, env)) ? "copied" : "failed";
}
