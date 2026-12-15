import { useEffect, useRef } from "react";
import TabNavItem from "../TabNavItem/tabNavItem";
import TabContent from "../TabContent/tabContent";
import ScaleBreadRecipe from "../ScaleBreadRecipe/scaleBreadRecipe";
import CalcDoughTemp from "../CalcDoughTemp/calcDoughTemp";
import RecipeSchedule from "../RecipeSchedule/recipeSchedule";
import "./tab.css";
import { useIntl } from "react-intl";
import { useAuth } from "../../Context/AuthContext";
import { useIsOwner } from "../../Hooks/useIsOwner";
import CopyPasteInputForm from "../CopyPasteInputForm/copyPasteInputForm";
import RecipeExplorer from "../RecipeExplorer/recipeExplorer";
import { useDrawer } from "../../Context/DrawerContext";
import usePageTitle from "../../Hooks/usePageTitle";
import { tabMessages } from "./tabMessages";

const Tab = () => {
  const { activeTab, setActiveTab } = useDrawer();
  const { user } = useAuth();
  const isOwner = useIsOwner();
  const intl = useIntl();
  const activeTabMessage = tabMessages[activeTab as keyof typeof tabMessages];
  usePageTitle(activeTabMessage ? intl.formatMessage(activeTabMessage) : null);
  const tabListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    tabListRef.current
      ?.querySelector<HTMLElement>('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeTab, user]);

  return (
    <div className="tabContainer" >
      <div className="tabsScroller">
      <div ref={tabListRef} role="tablist" aria-label={intl.formatMessage({ id: "tab.tools", defaultMessage: "Bread recipe tools" })} className="tabs">
        <TabNavItem id="tab1" title={intl.formatMessage(tabMessages.tab1)} activeTab={activeTab} setActiveTab={setActiveTab} />
        <TabNavItem id="tab2" title={intl.formatMessage(tabMessages.tab2)} activeTab={activeTab} setActiveTab={setActiveTab} />
        <TabNavItem id="tab3" title={intl.formatMessage(tabMessages.tab3)} activeTab={activeTab} setActiveTab={setActiveTab} />
        {isOwner && <TabNavItem id="tab4" title={intl.formatMessage(tabMessages.tab4)} activeTab={activeTab} setActiveTab={setActiveTab} />}
        {isOwner && <TabNavItem id="tab5" title={intl.formatMessage(tabMessages.tab5)} activeTab={activeTab} setActiveTab={setActiveTab} />}
      </div>
      </div>
      <div className="layout">
        <TabContent id="tab1" activeTab={activeTab}>
          <RecipeExplorer />        
        </TabContent>
        <TabContent id="tab2" activeTab={activeTab}>
          <ScaleBreadRecipe />
        </TabContent>
        <TabContent id="tab3" activeTab={activeTab}>
          <CalcDoughTemp />
        </TabContent>
        {isOwner && 
          <TabContent id="tab4" activeTab={activeTab}>
            <RecipeSchedule />
          </TabContent>
        }
        {isOwner &&
          <TabContent id="tab5" activeTab={activeTab}>
            <CopyPasteInputForm />
          </TabContent>
        }
      </div>
    </div>
  );
};

export default Tab;
