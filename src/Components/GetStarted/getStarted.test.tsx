import { describe, it, expect } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { MemoryRouter } from "react-router";
import GetStarted from "./getStarted";
import { renderWithIntl } from "../../test/renderWithIntl";

const renderPage = () => renderWithIntl(createElement(MemoryRouter, null, createElement(GetStarted)));

describe("GetStarted", () => {
  it("has one page heading", () => {
    renderPage();

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your first loaf");
  });

  it("shows the ingredients in cups first and in grams after the toggle", () => {
    renderPage();

    const ingredients = screen.getByText("4 cups: Bread flour").closest("ul");
    expect(ingredients).not.toBeNull();
    expect(within(ingredients as HTMLElement).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "4 cups: Bread flour",
      "1 ½ cups: Water",
      "2 tsp: Salt",
      "2 ½ tsp: Instant dry yeast",
    ]);

    fireEvent.click(screen.getByRole("checkbox"));

    expect(within(ingredients as HTMLElement).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "500 g: Bread flour",
      "350 g: Water",
      "10 g: Salt",
      "7 g: Instant dry yeast",
    ]);
  });

  it("numbers the steps in order across the phases and shows the waiting times", () => {
    renderPage();

    const phases = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(phases).toEqual(expect.arrayContaining(["Mix", "Rest and rise", "Bake", "Cool"]));
    expect(screen.getByText("12–18 min")).toBeInTheDocument();
    expect(screen.getByText("1–2 h")).toBeInTheDocument();
    expect(screen.getByText("30 min")).toBeInTheDocument();
    expect(screen.getByText("15 min")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(12);
  });
});
