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

export function canUseWebShare(nav: ShareNavigator, data: ShareData): boolean {
  if (typeof nav.share !== "function") return false;
  return typeof nav.canShare === "function" ? nav.canShare(data) : true;
}

export function copyWithSelection(text: string, doc: Document): boolean {
  const field = doc.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;top:0;left:-9999px;font-size:16px;opacity:0;";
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
      if ((err as { name?: unknown } | null)?.name === "AbortError") return "cancelled";
    }
  }
  return (await copyText(data.url, env)) ? "copied" : "failed";
}
