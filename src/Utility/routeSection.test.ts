import { describe, it, expect } from "vitest";
import { routeSection, shouldAnimateRoute } from "./routeSection";

describe("routeSection", () => {
  it("maps each page to its section", () => {
    expect(routeSection("/")).toBe("home");
    expect(routeSection("/learn")).toBe("learn");
    expect(routeSection("/learning/step/3")).toBe("learn");
    expect(routeSection("/tab")).toBe("tab");
    expect(routeSection("/tab/recipes/abc")).toBe("tab");
    expect(routeSection("/about-me")).toBe("about");
  });

  it("treats unknown paths as other", () => {
    expect(routeSection("/nope")).toBe("other");
    expect(routeSection("/learning")).toBe("other");
    expect(routeSection("/tabs")).toBe("other");
  });
});

describe("shouldAnimateRoute", () => {
  it("animates a move between pages", () => {
    expect(shouldAnimateRoute("/", "/learn")).toBe(true);
    expect(shouldAnimateRoute("/learn", "/tab")).toBe(true);
    expect(shouldAnimateRoute("/tab", "/about-me")).toBe(true);
    expect(shouldAnimateRoute("/about-me", "/missing")).toBe(true);
  });

  it("animates a move between lessons", () => {
    expect(shouldAnimateRoute("/learn", "/learning/step/1")).toBe(true);
    expect(shouldAnimateRoute("/learning/step/1", "/learning/step/2")).toBe(true);
  });

  it("does not animate selecting a recipe inside the tools page", () => {
    expect(shouldAnimateRoute("/tab", "/tab/recipes/abc")).toBe(false);
    expect(shouldAnimateRoute("/tab/recipes/abc", "/tab")).toBe(false);
    expect(shouldAnimateRoute("/tab/recipes/abc", "/tab/recipes/def")).toBe(false);
  });

  it("does not animate when the path is unchanged", () => {
    expect(shouldAnimateRoute("/learn", "/learn")).toBe(false);
  });
});
