import { describe, it, expect } from "vitest";
import { FIRST_BAKE_INGREDIENTS } from "./firstBakeRecipe";
import { formatIngredientDisplay } from "./formatIngredientDisplay";
import { localizeIngredientName } from "./localizeIngredientName";
import { intl } from "../test/intl";

const display = (unit: string) =>
  FIRST_BAKE_INGREDIENTS.map((ing) =>
    formatIngredientDisplay({ ...ing, ingredientName: localizeIngredientName(ing.ingredientName, intl) }, unit, intl),
  );

describe("FIRST_BAKE_INGREDIENTS", () => {
  it("shows cup and spoon amounts rounded the way every recipe on the site is", () => {
    expect(display("cups")).toEqual([
      "4 cups: Bread flour",
      "1 ½ cups: Water",
      "2 tsp: Salt",
      "2 ½ tsp: Instant dry yeast",
    ]);
  });

  it("shows grams", () => {
    expect(display("g")).toEqual([
      "500 g: Bread flour",
      "350 g: Water",
      "10 g: Salt",
      "7 g: Instant dry yeast",
    ]);
  });

  it("has baker's percentages that match the weights", () => {
    const flour = FIRST_BAKE_INGREDIENTS[0].grams;
    for (const ing of FIRST_BAKE_INGREDIENTS) {
      expect(ing.bakerPercentage).toBeCloseTo((ing.grams / flour) * 100, 5);
    }
  });
});
