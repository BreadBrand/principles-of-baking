export type RouteSection = "learn" | "tab" | "about" | "blog";

export function routeSection(pathname: string): RouteSection | null {
  if (pathname === "/learn" || pathname.startsWith("/learning/")) return "learn";
  if (pathname === "/tab" || pathname.startsWith("/tab/")) return "tab";
  if (pathname === "/blog" || pathname.startsWith("/blog/")) return "blog";
  if (pathname === "/about-me") return "about";
  return null;
}

export function shouldAnimateRoute(from: string, to: string): boolean {
  if (from === to) return false;
  return !(routeSection(from) === "tab" && routeSection(to) === "tab");
}

export function shouldResetScroll(from: string, to: string, action: string): boolean {
  return action !== "POP" && shouldAnimateRoute(from, to);
}
