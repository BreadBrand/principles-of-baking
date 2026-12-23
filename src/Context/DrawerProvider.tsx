import { useState, useEffect, useCallback, ReactNode } from "react";
import { DrawerContext } from "./DrawerContext";
import { MOBILE_MAX_WIDTH, NAV_COLLAPSE_MAX_WIDTH } from "../Constants/breakpoints";

export const DrawerProvider = ({ children }: {children: ReactNode }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isRecipeDrawerOpen, setIsRecipeDrawerOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("tab1");

  useEffect(() => {
    const closeWhenWiderThan = (maxWidth: number, close: () => void) => {
      const mql = window.matchMedia(`(min-width: ${maxWidth + 1}px)`);
      const handler = (e: MediaQueryListEvent) => {
        if (e.matches) close();
      };
      mql.addEventListener("change", handler);
      return () => mql.removeEventListener("change", handler);
    };

    const stopSideMenu = closeWhenWiderThan(NAV_COLLAPSE_MAX_WIDTH, () => setIsDrawerOpen(false));
    const stopRecipeDrawer = closeWhenWiderThan(MOBILE_MAX_WIDTH, () => setIsRecipeDrawerOpen(false));
    return () => {
      stopSideMenu();
      stopRecipeDrawer();
    };
  }, []);

  const openDrawer = () => {
    setIsRecipeDrawerOpen(false);
    setIsDrawerOpen(true);
  }
  const closeDrawer = () => setIsDrawerOpen(false);
  const toggleDrawer = () => setIsDrawerOpen(prev => !prev);

  const openRecipeDrawer = () => {
    setIsDrawerOpen(false);
    setIsRecipeDrawerOpen(true);
  }
  // Stable so RecipeDrawer can close itself on unmount.
  const closeRecipeDrawer = useCallback(() => setIsRecipeDrawerOpen(false), []);
  const toggleRecipeDrawer = () => setIsRecipeDrawerOpen(prev => !prev);

  // The recipe drawer is portaled out of its tab, so a hidden tab no longer
  // hides it: close it whenever the tab changes.
  const changeTab = useCallback((tab: string) => {
    setActiveTab(tab);
    setIsRecipeDrawerOpen(false);
  }, []);

  return (
    <DrawerContext.Provider value={{
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      isRecipeDrawerOpen,
      openRecipeDrawer,
      closeRecipeDrawer,
      toggleRecipeDrawer,
      selectedId,
      setSelectedId,
      activeTab,
      setActiveTab: changeTab
    }}>
      {children}
    </DrawerContext.Provider>
  );
};
