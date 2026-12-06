import type { ReactNode } from "react";
import { Link } from "react-router";
import { FormattedMessage } from "react-intl";
import "./lessonLayout.css";

const LESSONS = [
  { path: "/learn", label: <FormattedMessage id="lessons.firstBake" defaultMessage="First bake" /> },
  { path: "/learning/step/1", label: <FormattedMessage id="lessons.bakersPercentages" defaultMessage="Baker's percentages" /> },
  { path: "/learning/step/2", label: <FormattedMessage id="lessons.hydration" defaultMessage="Hydration" /> },
  { path: "/learning/step/3", label: <FormattedMessage id="lessons.fermentation" defaultMessage="Fermentation" /> },
  { path: "/learning/step/4", label: <FormattedMessage id="lessons.kneading" defaultMessage="Kneading" /> },
];

type LessonLayoutProps = {
  lesson: number;
  children: ReactNode;
};

const LessonLayout = ({ lesson, children }: LessonLayoutProps) => {
  const current = LESSONS[lesson];
  const Eyebrow = lesson > 0 ? "h1" : "p";

  return (
    <div className="lessonShell">
      <nav className="lessonRail" aria-labelledby="lessonRailHeading">
        <p id="lessonRailHeading" className="lessonRailHeading">
          <FormattedMessage id="lessons.heading" defaultMessage="Lessons" />
        </p>
        <ol className="lessonRailList">
          {LESSONS.map((entry, index) => (
            <li key={entry.path}>
              <Link to={entry.path} aria-current={index === lesson ? "step" : undefined}>
                {entry.label}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <div className="lessonMain">
        {current && <Eyebrow className="lessonEyebrow">{current.label}</Eyebrow>}
        {children}
      </div>
    </div>
  );
};

export default LessonLayout;
