import { createElement } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { Route, Routes, useNavigate } from "react-router";
import ViewTransitionRouter from "./viewTransitionRouter";

type NavigateTo = (to: string) => void;

const NavigatorProbe = ({ onReady }: { onReady: (navigate: NavigateTo) => void }) => {
  const navigate = useNavigate();
  onReady((to) => navigate(to));
  return null;
};

const page = (text: string) => createElement("p", null, text);

const renderApp = (startPath: string) => {
  window.history.pushState({}, "", startPath);
  let navigate: NavigateTo = () => {};
  render(
    <ViewTransitionRouter>
      <NavigatorProbe onReady={(fn) => { navigate = fn; }} />
      <Routes>
        <Route path="/" element={page("home page")} />
        <Route path="/learn" element={page("learn page")} />
        <Route path="/tab" element={page("tab page")} />
        <Route path="/tab/recipes/:id" element={page("recipe page")} />
      </Routes>
    </ViewTransitionRouter>
  );
  return (to: string) => act(() => navigate(to));
};

const mockReducedMotion = (matches: boolean) => {
  window.matchMedia = vi.fn().mockReturnValue({ matches }) as unknown as typeof window.matchMedia;
};

describe("ViewTransitionRouter", () => {
  const startViewTransition = vi.fn((update: () => void) => {
    update();
    return {};
  });

  const scrollTo = vi.fn();

  beforeEach(() => {
    startViewTransition.mockClear();
    scrollTo.mockClear();
    window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
    mockReducedMotion(false);
    document.startViewTransition = startViewTransition as unknown as typeof document.startViewTransition;
  });

  afterEach(() => {
    delete (document as { startViewTransition?: unknown }).startViewTransition;
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it("changes the page inside a view transition when moving between pages", () => {
    const go = renderApp("/");
    expect(screen.getByText("home page")).toBeInTheDocument();

    go("/learn");

    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(screen.getByText("learn page")).toBeInTheDocument();
  });

  it("does not run a transition when selecting a recipe on the tools page", () => {
    const go = renderApp("/tab");

    go("/tab/recipes/abc");

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(screen.getByText("recipe page")).toBeInTheDocument();
  });

  it("does not run a transition when the user prefers reduced motion", () => {
    mockReducedMotion(true);
    const go = renderApp("/");

    go("/learn");

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(screen.getByText("learn page")).toBeInTheDocument();
  });

  it("still navigates when the browser has no view transition support", () => {
    delete (document as { startViewTransition?: unknown }).startViewTransition;
    const go = renderApp("/");

    go("/learn");

    expect(screen.getByText("learn page")).toBeInTheDocument();
  });

  it("still navigates when matchMedia is unavailable", () => {
    delete (window as { matchMedia?: unknown }).matchMedia;
    const go = renderApp("/");

    go("/learn");

    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(screen.getByText("learn page")).toBeInTheDocument();
  });

  it("jumps to the top of the new page after a transition", () => {
    const go = renderApp("/");

    go("/learn");

    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("jumps to the top when there is no transition to run", () => {
    mockReducedMotion(true);
    const go = renderApp("/");

    go("/learn");

    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("keeps the scroll position when selecting a recipe on the tools page", () => {
    const go = renderApp("/tab");

    go("/tab/recipes/abc");

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("leaves the scroll position to the browser when going back", async () => {
    const go = renderApp("/");
    go("/learn");
    scrollTo.mockClear();

    act(() => window.history.back());

    await waitFor(() => expect(screen.getByText("home page")).toBeInTheDocument());
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
