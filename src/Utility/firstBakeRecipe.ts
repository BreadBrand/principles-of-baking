import type { Ingredient } from "../types/models";

const doughIngredient = (
  ingredientName: string,
  grams: number,
  densityGPerMl: number,
  bakerPercentage: number,
): Ingredient => ({
  id: ingredientName.toLowerCase().replace(/\s+/g, "-"),
  ingredientName,
  bakerPercentage,
  quantity: grams,
  unit: "g",
  grams,
  phase: "dough",
  densityGPerMl,
});

export const FIRST_BAKE_INGREDIENTS: Ingredient[] = [
  doughIngredient("Bread flour", 500, 0.52, 100),
  doughIngredient("Water", 350, 1, 70),
  doughIngredient("Salt", 10, 1.2, 2),
  doughIngredient("Instant dry yeast", 7, 0.6, 1.4),
];
