import { useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import Button from "../Button/button";
import YeastToggle from "../YeastToggle/YeastToggle";
import useConvertYeast, { type YeastType } from "../../Hooks/useConvertYeast";
import { buildShowcaseDough } from "../../Utility/showcaseDough";
import { localizeIngredientName } from "../../Utility/localizeIngredientName";
import "./landingShowcase.css";

const LOAF_OPTIONS = [1, 2, 3, 4];

type LandingShowcaseProps = {
  onInstall?: () => void;
};

const LandingShowcase = ({ onInstall }: LandingShowcaseProps) => {
  const intl = useIntl();
  const { convertYeast } = useConvertYeast();
  const [leaven, setLeaven] = useState<YeastType>("dry");
  const [loaves, setLoaves] = useState(1);

  const dough = buildShowcaseDough(leaven, loaves, convertYeast);
  const toggleLeaven = () => setLeaven(previous => (previous === "dry" ? "sourdough" : "dry"));
  const formatPercent = (value: number) => intl.formatNumber(value / 100, { style: "percent", maximumFractionDigits: 1 });

  return (
    <section className="showcase" aria-labelledby="showcaseTitle">
      <div className="showcaseInner">
        <div className="showcaseCopy">
          <p className="showcaseEyebrow">
            <FormattedMessage id="lessons.bakersPercentages" defaultMessage="Baker's percentages" />
          </p>
          <h2 id="showcaseTitle">
            <FormattedMessage id="showcase.title" defaultMessage="Scale it. Convert it. Bake it." />
          </h2>
          <p className="showcaseText">
            <FormattedMessage
              id="showcase.text"
              defaultMessage="Change the number of loaves, or swap dry yeast for sourdough, and every ingredient is recalculated for you. Hydration stays the same either way."
            />
          </p>
          <div className="showcaseActions">
            <Button to="/tab">
              <FormattedMessage id="landing.cta" defaultMessage="Try the recipe scaler" />
            </Button>
            {onInstall && (
              <Button onClick={onInstall}>
                <FormattedMessage id="landing.install" defaultMessage="Install App" />
              </Button>
            )}
          </div>
        </div>

        <div className="showcasePanel">
          <div className="showcaseControls">
            <YeastToggle yeastType={leaven} onChange={toggleLeaven} />
            <div className="showcaseLoaves" role="radiogroup" aria-labelledby="showcaseLoavesLabel">
              <span id="showcaseLoavesLabel">
                <FormattedMessage id="showcase.loaves" defaultMessage="Loaves" />
              </span>
              {LOAF_OPTIONS.map(option => (
                <label key={option} className="showcaseLoafOption">
                  <input
                    type="radio"
                    name="showcaseLoaves"
                    value={option}
                    checked={option === loaves}
                    onChange={() => setLoaves(option)}
                  />
                  {option}
                </label>
              ))}
            </div>
          </div>

          <table className="showcaseTable">
            <thead>
              <tr>
                <th scope="col"><FormattedMessage id="showcase.ingredient" defaultMessage="Ingredient" /></th>
                <th scope="col"><FormattedMessage id="showcase.grams" defaultMessage="Grams" /></th>
                <th scope="col"><FormattedMessage id="showcase.bakersPercent" defaultMessage="Baker's %" /></th>
              </tr>
            </thead>
            <tbody>
              {dough.rows.map(row => (
                <tr key={`${row.name}-${row.grams}`}>
                  <th scope="row">{localizeIngredientName(row.name, intl)}</th>
                  <td>{intl.formatNumber(row.grams)}</td>
                  <td>{row.role === "flour" ? null : formatPercent(row.percent)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="showcaseSummary" role="status">
            <span>
              <FormattedMessage
                id="showcase.hydration"
                defaultMessage="Hydration {hydration, number, percent} either way"
                values={{ hydration: dough.hydration / 100 }}
              />
            </span>
            <span>
              {dough.hasStarter ? (
                <FormattedMessage
                  id="showcase.totalFlourWithStarter"
                  defaultMessage="Total flour {grams, number} g (starter included)"
                  values={{ grams: dough.totalFlour }}
                />
              ) : (
                <FormattedMessage
                  id="showcase.totalFlour"
                  defaultMessage="Total flour {grams, number} g"
                  values={{ grams: dough.totalFlour }}
                />
              )}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
};

export default LandingShowcase;
