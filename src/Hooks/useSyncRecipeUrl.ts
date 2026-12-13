import { useEffect, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { useDrawer } from "../Context/DrawerContext";

export function computeRecipeUrl(activeTab: string, selectedId: string | null): string {
  return activeTab === "tab1" && selectedId ? `/tab/recipes/${selectedId}` : "/tab";
}

export type RecipeUrlSnapshot = {
  urlId: string | undefined;
  selectedId: string | null;
  activeTab: string;
};

export type RecipeUrlSyncResult =
  | { kind: "setSelectedId"; id: string }
  | { kind: "clearSelectedId" }
  | { kind: "navigate"; to: string }
  | { kind: "noop" };

export function resolveRecipeUrlSync(input: {
  prev: RecipeUrlSnapshot | null;
  urlId: string | undefined;
  selectedId: string | null;
  activeTab: string;
  pathname: string;
}): RecipeUrlSyncResult {
  const { prev, urlId, selectedId, activeTab, pathname } = input;

  const urlIdChanged = prev === null ? true : prev.urlId !== urlId;
  const selectedIdChanged = prev === null ? false : prev.selectedId !== selectedId;
  const activeTabChanged = prev === null ? false : prev.activeTab !== activeTab;

  if (urlIdChanged) {
    if (urlId !== undefined && urlId !== selectedId) {
      return { kind: "setSelectedId", id: urlId };
    }
    if (urlId === undefined && selectedId !== null && activeTab === "tab1") {
      return { kind: "clearSelectedId" };
    }
  }

  if (urlIdChanged || selectedIdChanged || activeTabChanged) {
    const target = computeRecipeUrl(activeTab, selectedId);
    if (target !== pathname) {
      return { kind: "navigate", to: target };
    }
  }

  return { kind: "noop" };
}

const useSyncRecipeUrl = () => {
  const { id: urlId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { activeTab, selectedId, setSelectedId } = useDrawer();
  const prev = useRef<RecipeUrlSnapshot | null>(null);

  useEffect(() => {
    const result = resolveRecipeUrlSync({ prev: prev.current, urlId, selectedId, activeTab, pathname });
    prev.current = { urlId, selectedId, activeTab };

    if (result.kind === "setSelectedId") {
      setSelectedId(result.id);
    } else if (result.kind === "clearSelectedId") {
      setSelectedId(null);
    } else if (result.kind === "navigate") {
      navigate(result.to, { replace: true });
    }
  }, [urlId, selectedId, activeTab, pathname, navigate, setSelectedId]);

  return { pendingUrlId: urlId };
};

export default useSyncRecipeUrl;
