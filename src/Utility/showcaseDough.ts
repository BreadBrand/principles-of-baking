import type { Ingredient, YeastType } from "../types/models";
import { FIRST_BAKE_INGREDIENTS } from "./firstBakeRecipe";
import { isFlour, isStarter, isWater } from "./ingredientMatchers";
import { ingredientRole, type IngredientRole } from "./ingredientRole";
import { scaleRecipe } from "./scaleRecipe";

export type DoughRow = {
  id: string;
  name: string;
  role: IngredientRole | null;
  grams: number;
  percent: number;
};

export type DoughSummary = {
  rows: DoughRow[];
  totalFlour: number;
  hydration: number;
  hasStarter: boolean;
};

type ConvertYeast = (ingredients: Ingredient[], from: YeastType) => Ingredient[];

const LOAF_GRAMS = FIRST_BAKE_INGREDIENTS.reduce((sum, ingredient) => sum + ingredient.grams, 0);

const sumGrams = (ingredients: Ingredient[]) => ingredients.reduce((sum, ingredient) => sum + ingredient.grams, 0);

function describeDough(ingredients: Ingredient[]): DoughSummary {
  const starterGrams = sumGrams(ingredients.filter((i) => isStarter(i.ingredientName)));
  const flour = sumGrams(ingredients.filter((i) => isFlour(i.ingredientName) && !isStarter(i.ingredientName))) + starterGrams / 2;
  const water = sumGrams(ingredients.filter((i) => isWater(i.ingredientName))) + starterGrams / 2;

  return {
    rows: ingredients.map((ingredient) => ({
      id: ingredient.id,
      name: ingredient.ingredientName,
      role: ingredientRole(ingredient.ingredientName),
      grams: ingredient.grams,
      percent: flour > 0 ? (ingredient.grams / flour) * 100 : 0,
    })),
    totalFlour: Math.round(flour),
    hydration: flour > 0 ? Math.round((water / flour) * 100) : 0,
    hasStarter: starterGrams > 0,
  };
}

export function buildShowcaseDough(leaven: YeastType, loaves: number, convertYeast: ConvertYeast): DoughSummary {
  const scaled = scaleRecipe(FIRST_BAKE_INGREDIENTS, LOAF_GRAMS * loaves);
  const dough = FIRST_BAKE_INGREDIENTS.map((ingredient) => {
    const grams = scaled.find((entry) => entry.ingredientName === ingredient.ingredientName)?.grams ?? 0;
    return { ...ingredient, grams, quantity: grams };
  });

  return describeDough(leaven === "sourdough" ? convertYeast(dough, "dry") : dough);
}
