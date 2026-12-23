import { useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { Recipe } from "../../types/models";
import UnitToggle from "../UnitToggle/UnitToggle";
import YeastToggle from "../YeastToggle/YeastToggle";
import useConvertYeast, { YeastType } from "../../Hooks/useConvertYeast";
import { isStarter, isWater, isYeast } from "../../Utility/ingredientMatchers";
import { formatIngredientDisplay } from "../../Utility/formatIngredientDisplay";
import { groupByPhase } from "../../Utility/groupByPhase";
import { formatRecipeMeta } from "../../Utility/formatRecipeMeta";
import ShareLinkButton from "../ShareLinkButton/shareLinkButton";
import "./recipeDetailView.css";

type RecipeDetailViewProps = {
  recipe: Recipe | null;
  // Off in the scaler: its recipe is a scaled copy, and the link would open the original.
  shareable?: boolean;
};

const VOLUME_UNITS = ["cups", "tbls", "tbsp", "tsp"];

function inferBaseYeastType(recipe: Recipe): YeastType {
  return recipe.yeastType ?? (recipe.doughIngredients.some(i => isStarter(i.ingredientName)) ? "sourdough" : "dry");
}

function inferInitialUnit(recipe: Recipe | null): string {
  if (!recipe) return "g";
  const isVolumeBased = recipe.doughIngredients.some(i => VOLUME_UNITS.includes(i.unit.toLowerCase()));
  return isVolumeBased ? "cups" : "g";
}

const RecipeDetailView = ({ recipe, shareable = false }: RecipeDetailViewProps) => {
  const [unit, setUnit] = useState(() => inferInitialUnit(recipe));
  const [yeastType, setYeastType] = useState<YeastType>(() => recipe ? inferBaseYeastType(recipe) : "dry");
  const { convertYeast } = useConvertYeast();
  const intl = useIntl();

  if (!recipe) return null;

  const hasWater = recipe.doughIngredients.some(i => isWater(i.ingredientName));
  const hasYeastOrStarter = recipe.doughIngredients.some(i => isYeast(i.ingredientName) || isStarter(i.ingredientName));

  const toggleUnit = () => {
    setUnit(previous => previous === "g" ? "cups" : "g")
  }

  const toggleYeast = () => {
    setYeastType(previous => previous === "dry" ? "sourdough" : "dry");
  };

  const baseYeastType: YeastType = inferBaseYeastType(recipe);
  const displayDoughIngredients = yeastType !== baseYeastType
    ? convertYeast(recipe.doughIngredients, baseYeastType)
    : recipe.doughIngredients;
  const displayIngredients = [...displayDoughIngredients, ...(recipe.otherIngredients ?? [])];
  const ingredientGroups = groupByPhase(displayIngredients);
  const metaItems = formatRecipeMeta(recipe.meta, intl);

  return (
    <div className="recipeDetailView">
      <div className="toggleRow">
        <UnitToggle unit={unit} onChange={toggleUnit} />
        {hasWater && hasYeastOrStarter && (
          <>
            <span className="toggleDivider" />
            <YeastToggle yeastType={yeastType} onChange={toggleYeast} />
          </>
        )}
      </div>
      <div className="recipeTitleRow">
        <h2>{recipe.title}</h2>
        {shareable && <ShareLinkButton recipeId={recipe.id} title={recipe.title} />}
      </div>
      <h5>{recipe.description}</h5>
      {metaItems.length > 0 && (
        <ul className="recipeMeta" role="list">
          {metaItems.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      <div className="body">
        <div>
          <div className="sectionLabel"><FormattedMessage id="recipeDetailView.ingredients" defaultMessage="Ingredients" /></div>
          {ingredientGroups.map(group => (
            <div key={group.phase || "__main__"} className="ingredientGroup">
              {group.phase && <div className="subsectionLabel">{group.phase}</div>}
              <ul className="ingredients" role="list">
                {group.items.map(ing => (
                  <li key={ing.ingredientName}>
                    {formatIngredientDisplay(ing, unit, intl)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div>
          <div className="sectionLabel"><FormattedMessage id="recipeDetailView.instructions" defaultMessage="Instructions" /></div>
          <ol className="instructions" role="list">
            {recipe.instructions.map(inst => (
              <li key={inst}>{inst}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
};

export default RecipeDetailView;
