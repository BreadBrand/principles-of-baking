import { describe, it, expect } from "vitest";
import { ingredientRole } from "./ingredientRole";

describe("ingredientRole", () => {
  it("recognises the ingredients of a basic loaf", () => {
    expect(ingredientRole("Bread flour")).toBe("flour");
    expect(ingredientRole("Water")).toBe("water");
    expect(ingredientRole("Salt")).toBe("salt");
    expect(ingredientRole("Instant dry yeast")).toBe("yeast");
  });

  it("recognises a sourdough starter before the yeast and flour words it may contain", () => {
    expect(ingredientRole("sourdough starter")).toBe("starter");
    expect(ingredientRole("rye flour levain")).toBe("starter");
  });

  it("returns null for anything else", () => {
    expect(ingredientRole("butter")).toBeNull();
  });
});
