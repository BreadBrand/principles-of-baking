import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { fireEvent, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import LandingShowcase from "./landingShowcase";
import { renderWithIntl } from "../../test/renderWithIntl";

const renderShowcase = (onInstall?: () => void) =>
  renderWithIntl(createElement(MemoryRouter, null, createElement(LandingShowcase, { onInstall })));

const rows = () =>
  within(screen.getByRole("table"))
    .getAllByRole("row")
    .slice(1)
    .map((row) => [within(row).getByRole("rowheader"), ...within(row).getAllByRole("cell")].map((cell) => cell.textContent));

describe("LandingShowcase", () => {
  it("starts with one loaf made with dry yeast", () => {
    renderShowcase();

    expect(screen.getByRole("heading", { level: 2, name: "Scale it. Convert it. Bake it." })).toBeInTheDocument();
    expect(rows()).toEqual([
      ["Bread flour", "500", "100%"],
      ["Water", "350", "70%"],
      ["Salt", "10", "2%"],
      ["Instant dry yeast", "7", "1.4%"],
    ]);
    expect(screen.getByRole("status")).toHaveTextContent("Hydration 70% either way");
    expect(screen.getByRole("status")).toHaveTextContent("Total flour 500 g");
  });

  it("scales the recipe when more loaves are chosen", () => {
    renderShowcase();

    fireEvent.click(screen.getByRole("radio", { name: "3" }));

    expect(rows()[0]).toEqual(["Bread flour", "1,500", "100%"]);
    expect(rows()[3]).toEqual(["Instant dry yeast", "21", "1.4%"]);
    expect(screen.getByRole("status")).toHaveTextContent("Total flour 1,500 g");
  });

  it("converts to sourdough and keeps the hydration the same", () => {
    renderShowcase();

    fireEvent.click(screen.getByRole("checkbox"));

    expect(rows()).toEqual([
      ["Bread flour", "450", "90%"],
      ["Water", "300", "60%"],
      ["Salt", "10", "2%"],
      ["Sourdough starter", "100", "20%"],
    ]);
    expect(screen.queryByText("Instant dry yeast")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Hydration 70% either way");
    expect(screen.getByRole("status")).toHaveTextContent("Total flour 500 g (starter included)");
  });

  it("links to the recipe scaler", () => {
    renderShowcase();

    expect(screen.getByRole("link", { name: "Try the recipe scaler" })).toHaveAttribute("href", "/tab");
  });

  it("offers the install button only when installing is possible", () => {
    const onInstall = vi.fn();
    const { unmount } = renderShowcase(onInstall);

    fireEvent.click(screen.getByRole("button", { name: "Install App" }));
    expect(onInstall).toHaveBeenCalledTimes(1);
    unmount();

    renderShowcase();
    expect(screen.queryByRole("button", { name: "Install App" })).not.toBeInTheDocument();
  });
});
