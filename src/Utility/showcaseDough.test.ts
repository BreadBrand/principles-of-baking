import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { buildShowcaseDough } from "./showcaseDough";
import useConvertYeast from "../Hooks/useConvertYeast";

const { convertYeast } = renderHook(() => useConvertYeast()).result.current;

const grams = (summary: ReturnType<typeof buildShowcaseDough>) =>
  Object.fromEntries(summary.rows.map((row) => [row.role, row.grams]));

const percents = (summary: ReturnType<typeof buildShowcaseDough>) =>
  Object.fromEntries(summary.rows.map((row) => [row.role, Math.round(row.percent * 10) / 10]));

describe("buildShowcaseDough", () => {
  it("returns the first-bake recipe for one loaf with dry yeast", () => {
    const dough = buildShowcaseDough("dry", 1, convertYeast);

    expect(grams(dough)).toEqual({ flour: 500, water: 350, salt: 10, yeast: 7 });
    expect(percents(dough)).toEqual({ flour: 100, water: 70, salt: 2, yeast: 1.4 });
    expect(dough.totalFlour).toBe(500);
    expect(dough.hydration).toBe(70);
    expect(dough.hasStarter).toBe(false);
  });

  it("scales every ingredient with the number of loaves", () => {
    const dough = buildShowcaseDough("dry", 3, convertYeast);

    expect(grams(dough)).toEqual({ flour: 1500, water: 1050, salt: 30, yeast: 21 });
    expect(dough.totalFlour).toBe(1500);
    expect(dough.hydration).toBe(70);
  });

  it("swaps the yeast for a starter and takes its flour and water out of the recipe", () => {
    const dough = buildShowcaseDough("sourdough", 1, convertYeast);

    expect(grams(dough)).toEqual({ flour: 450, water: 300, salt: 10, starter: 100 });
    expect(dough.rows.some((row) => row.role === "yeast")).toBe(false);
    expect(dough.hasStarter).toBe(true);
  });

  it("expresses a sourdough recipe against the flour in the starter too, so hydration is unchanged", () => {
    const dough = buildShowcaseDough("sourdough", 1, convertYeast);

    expect(dough.totalFlour).toBe(500);
    expect(dough.hydration).toBe(70);
    expect(percents(dough)).toEqual({ flour: 90, water: 60, salt: 2, starter: 20 });
  });

  it("keeps the sourdough conversion consistent at every loaf count", () => {
    for (const loaves of [1, 2, 3, 4]) {
      const dough = buildShowcaseDough("sourdough", loaves, convertYeast);

      expect(dough.totalFlour).toBe(500 * loaves);
      expect(dough.hydration).toBe(70);
      expect(grams(dough).starter).toBe(100 * loaves);
    }
  });
});
