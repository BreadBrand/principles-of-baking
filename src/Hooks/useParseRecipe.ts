import { useState, useCallback } from "react";
import { RecipeDTO } from "../types/dto";
import { auth } from "../firebase";
import { getAuthToken, buildApiUrl } from "../Utility/apiClient";

const parseErrorBody = (body: string, fallbackMessage: string): { message: string; errorCode: string } => {
  try {
    const parsed = JSON.parse(body);
    return { message: parsed.message || fallbackMessage, errorCode: parsed.error || "" };
  } catch {
    return { message: fallbackMessage, errorCode: "" };
  }
};

export type ParseError = { kind: "empty" } | { kind: "failed"; message: string | null };

interface ParseResult {
  recipe: RecipeDTO | null;
  loading: boolean;
  error: ParseError | null;
  parseFailed: boolean;
  parseRecipe: (text: string) => Promise<boolean>;
  clearError: () => void;
}

export function useParseRecipe(): ParseResult {
  const [recipe, setRecipe] = useState<RecipeDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ParseError | null>(null);
  const [parseFailed, setParseFailed] = useState(false);

  const parseRecipe = useCallback(async (text: string): Promise<boolean> => {
    if (!text.trim()) {
      setError({ kind: "empty" });
      return false;
    }

    setLoading(true);
    setError(null);
    setParseFailed(false);

    try {
      const idToken = await getAuthToken(auth.currentUser, "Not authenticated");
      const url = buildApiUrl("api/recipes/parse");

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`,
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const body = await response.text();
        const { message, errorCode } = parseErrorBody(body, body || `Server returned ${response.status}`);
        if (errorCode === "PARSE_FAILED") setParseFailed(true);
        throw new Error(message);
      }

      const data: RecipeDTO = await response.json();
      setRecipe(data);
      return true;
    } catch (err) {
      console.log("Parse failed:", err);
      setError({ kind: "failed", message: err instanceof Error ? err.message : null });
      setRecipe(null);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setParseFailed(false);
  }, []);

  return { recipe, loading, error, parseFailed, parseRecipe, clearError };
}
