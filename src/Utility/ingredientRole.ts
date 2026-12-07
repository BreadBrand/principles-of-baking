import { isFlour, isStarter, isWater, isYeast } from "./ingredientMatchers";

export type IngredientRole = "flour" | "water" | "salt" | "yeast" | "starter";

export function ingredientRole(name: string): IngredientRole | null {
  if (isStarter(name)) return "starter";
  if (isFlour(name)) return "flour";
  if (isWater(name)) return "water";
  if (isYeast(name)) return "yeast";
  if (name.toLowerCase().includes("salt")) return "salt";
  return null;
}
