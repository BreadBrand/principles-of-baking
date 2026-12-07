import { describe, it, expect } from "vitest";
import { screen, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import LessonLayout from "./lessonLayout";
import { renderWithIntl } from "../../test/renderWithIntl";

const renderLesson = (lesson: number) =>
  renderWithIntl(
    createElement(MemoryRouter, null, createElement(LessonLayout, { lesson, children: createElement("p", null, "lesson body") })),
  );

describe("LessonLayout", () => {
  it("lists every lesson and marks the current one", () => {
    renderLesson(2);

    const rail = screen.getByRole("navigation", { name: "Lessons" });
    const links = within(rail).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "First bake",
      "Baker's percentages",
      "Hydration",
      "Fermentation",
      "Kneading",
    ]);
    expect(within(rail).getByRole("link", { current: "step" })).toHaveTextContent("Hydration");
    expect(links[2]).toHaveAttribute("href", "/learning/step/2");
    expect(links[0]).toHaveAttribute("href", "/learn");
  });

  it("makes the lesson name the page heading on numbered lessons", () => {
    renderLesson(3);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Fermentation");
    expect(screen.getByText("lesson body")).toBeInTheDocument();
  });

  it("leaves the heading to the first-bake page, which has its own", () => {
    renderLesson(0);

    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
    expect(screen.getAllByText("First bake").length).toBeGreaterThan(0);
  });

  it("shows no current lesson or label for a lesson that does not exist", () => {
    renderLesson(9);

    expect(screen.queryByRole("link", { current: "step" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  });
});
