import type { IntlShape, MessageDescriptor } from "react-intl";
import { ingredientRole, type IngredientRole } from "./ingredientRole";

const nameMessages: Record<IngredientRole, MessageDescriptor> = {
  flour: { id: "ingredientName.flour", defaultMessage: "Bread flour" },
  water: { id: "ingredientName.water", defaultMessage: "Water" },
  salt: { id: "ingredientName.salt", defaultMessage: "Salt" },
  yeast: { id: "ingredientName.yeast", defaultMessage: "Instant dry yeast" },
  starter: { id: "ingredientName.starter", defaultMessage: "Sourdough starter" },
};

export function localizeIngredientName(name: string, intl: IntlShape): string {
  const role = ingredientRole(name);
  return role ? intl.formatMessage(nameMessages[role]) : name;
}
