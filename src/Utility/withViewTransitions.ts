import type { ComponentProps } from "react";
import { flushSync } from "react-dom";
import type { unstable_HistoryRouter as HistoryRouter } from "react-router";
import { shouldAnimateRoute, shouldResetScroll } from "./routeSection";

export type RouterHistory = ComponentProps<typeof HistoryRouter>["history"];
type HistoryListener = Parameters<RouterHistory["listen"]>[0];

const canAnimate = (): boolean =>
  typeof document.startViewTransition === "function" &&
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function withViewTransitions(history: RouterHistory): RouterHistory {
  let currentPath = history.location.pathname;

  return Object.create(history, {
    listen: {
      value: (listener: HistoryListener) =>
        history.listen((update) => {
          const from = currentPath;
          currentPath = update.location.pathname;
          const scrollToTop = () => {
            if (shouldResetScroll(from, currentPath, update.action)) window.scrollTo(0, 0);
          };

          if (!canAnimate() || !shouldAnimateRoute(from, currentPath)) {
            listener(update);
            scrollToTop();
            return;
          }

          document.startViewTransition(() => {
            flushSync(() => listener(update));
            scrollToTop();
          });
        }),
    },
  });
}
