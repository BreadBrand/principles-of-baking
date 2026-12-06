import { useState, type ReactNode } from "react";
import {
  unstable_HistoryRouter as HistoryRouter,
  UNSAFE_createBrowserHistory as createBrowserHistory,
} from "react-router";
import { withViewTransitions } from "../../Utility/withViewTransitions";
import "./viewTransitionRouter.css";

type ViewTransitionRouterProps = {
  children: ReactNode;
};

const ViewTransitionRouter = ({ children }: ViewTransitionRouterProps) => {
  const [history] = useState(() => withViewTransitions(createBrowserHistory({ v5Compat: true })));

  return (
    <HistoryRouter history={history} useTransitions={false}>
      {children}
    </HistoryRouter>
  );
};

export default ViewTransitionRouter;
