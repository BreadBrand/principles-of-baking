import { describe, it, expect } from "vitest";
import { routeSection, shouldAnimateRoute, shouldResetScroll } from "./routeSection";

describe("routeSection", () => {
  it("maps each page to its section", () => {
    expect(routeSection("/learn")).toBe("learn");
    expect(routeSection("/learning/step/3")).toBe("learn");
    expect(routeSection("/tab")).toBe("tab");
    expect(routeSection("/tab/recipes/abc")).toBe("tab");
    expect(routeSection("/about-me")).toBe("about");
    expect(routeSection("/blog")).toBe("blog");
    expect(routeSection("/blog/learning-go")).toBe("blog");
  });

  it("has no section for the home page or unknown paths", () => {
    expect(routeSection("/")).toBeNull();
    expect(routeSection("/nope")).toBeNull();
    expect(routeSection("/learning")).toBeNull();
    expect(routeSection("/tabs")).toBeNull();
    expect(routeSection("/blogger")).toBeNull();
  });
});

describe("shouldAnimateRoute", () => {
  it("animates a move between pages", () => {
    expect(shouldAnimateRoute("/", "/learn")).toBe(true);
    expect(shouldAnimateRoute("/learn", "/tab")).toBe(true);
    expect(shouldAnimateRoute("/tab", "/about-me")).toBe(true);
    expect(shouldAnimateRoute("/about-me", "/missing")).toBe(true);
    expect(shouldAnimateRoute("/blog", "/blog/learning-go")).toBe(true);
    expect(shouldAnimateRoute("/about-me", "/blog")).toBe(true);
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

describe("shouldResetScroll", () => {
  it("scrolls to the top when moving forward to another page or lesson", () => {
    expect(shouldResetScroll("/", "/learn", "PUSH")).toBe(true);
    expect(shouldResetScroll("/learning/step/1", "/learning/step/2", "PUSH")).toBe(true);
  });

  it("leaves the scroll position alone when going back or forward in the browser", () => {
    expect(shouldResetScroll("/learning/step/2", "/learning/step/1", "POP")).toBe(false);
  });

  it("leaves the scroll position alone on the tools page and when the path is unchanged", () => {
    expect(shouldResetScroll("/tab", "/tab/recipes/abc", "PUSH")).toBe(false);
    expect(shouldResetScroll("/learn", "/learn", "REPLACE")).toBe(false);
  });
});
