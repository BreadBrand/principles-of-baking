export type RouteSection = "home" | "learn" | "tab" | "about" | "other";

export function routeSection(pathname: string): RouteSection {
  if (pathname === "/") return "home";
  if (pathname === "/learn" || pathname.startsWith("/learning/")) return "learn";
  if (pathname === "/tab" || pathname.startsWith("/tab/")) return "tab";
  if (pathname === "/about-me") return "about";
  return "other";
}

export function shouldAnimateRoute(from: string, to: string): boolean {
  if (from === to) return false;
  return !(routeSection(from) === "tab" && routeSection(to) === "tab");
}

export function shouldResetScroll(from: string, to: string, action: string): boolean {
  return action !== "POP" && shouldAnimateRoute(from, to);
}
