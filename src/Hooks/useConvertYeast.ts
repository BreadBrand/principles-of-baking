import { Ingredient, YeastType } from "../types/models";
import { isFlour, isWater, isYeast, isStarter } from "../Utility/ingredientMatchers";
import { createId } from "../Utility/createId";

export type { YeastType };

const gramsOrQuantity = (ing: Ingredient): number => ing.grams || ing.quantity;

const useConvertYeast = () => {
  const convertYeast = (ingredients: Ingredient[], from: YeastType): Ingredient[] => {
    if (from === "dry") {
      const hasYeast = ingredients.some(i => isYeast(i.ingredientName));
      if (!hasYeast) return ingredients;

      const yeastPhase = ingredients.find(i => isYeast(i.ingredientName))?.phase ?? "";

      const totalFlourGrams = ingredients
        .filter(i => isFlour(i.ingredientName))
        .reduce((sum, i) => sum + gramsOrQuantity(i), 0);

      if (totalFlourGrams === 0) return ingredients;

      const starterGrams = Math.round(totalFlourGrams * 0.2);
      const half = starterGrams / 2;

      const totalWaterGrams = ingredients
        .filter(i => isWater(i.ingredientName))
        .reduce((sum, i) => sum + gramsOrQuantity(i), 0);

      return [
        ...ingredients
          .filter(i => !isYeast(i.ingredientName))
          .map(i => {
            if (isFlour(i.ingredientName)) {
              const ratio = gramsOrQuantity(i) / totalFlourGrams;
              const subtract = half * ratio;
              return { ...i, grams: Math.round(gramsOrQuantity(i) - subtract), quantity: Math.round(i.quantity - subtract) };
            }
            if (isWater(i.ingredientName)) {
              const ratio = gramsOrQuantity(i) / totalWaterGrams;
              const subtract = half * ratio;
              return { ...i, grams: Math.max(0, Math.round(gramsOrQuantity(i) - subtract)), quantity: Math.max(0, Math.round(i.quantity - subtract)) };
            }
            return i;
          }),
        {
          id: createId(),
          ingredientName: "sourdough starter",
          quantity: starterGrams,
          unit: "g",
          grams: starterGrams,
          phase: yeastPhase,
          bakerPercentage: 0,
          densityGPerMl: 1.0,
        },
      ];
    } else {
      const starterIngredient = ingredients.find(i => isStarter(i.ingredientName));
      if (!starterIngredient) return ingredients;

      const starterGrams = gramsOrQuantity(starterIngredient);
      const half = starterGrams / 2;

      const nonStarter = ingredients.filter(i => !isStarter(i.ingredientName));

      const totalFlourGrams = nonStarter
        .filter(i => isFlour(i.ingredientName))
        .reduce((sum, i) => sum + gramsOrQuantity(i), 0);

      const totalWaterGrams = nonStarter
        .filter(i => isWater(i.ingredientName))
        .reduce((sum, i) => sum + gramsOrQuantity(i), 0);

      const restoredIngredients = nonStarter.map(i => {
          if (isFlour(i.ingredientName)) {
            const ratio = totalFlourGrams > 0 ? gramsOrQuantity(i) / totalFlourGrams : 1;
            const add = half * ratio;
            return { ...i, grams: Math.round(gramsOrQuantity(i) + add), quantity: Math.round(i.quantity + add) };
          }
          if (isWater(i.ingredientName)) {
            const ratio = totalWaterGrams > 0 ? gramsOrQuantity(i) / totalWaterGrams : 1;
            const add = half * ratio;
            return { ...i, grams: Math.round(gramsOrQuantity(i) + add), quantity: Math.round(i.quantity + add) };
          }
          return i;
        });

      const restoredFlourGrams = restoredIngredients
        .filter(i => isFlour(i.ingredientName))
        .reduce((sum, i) => sum + gramsOrQuantity(i), 0);

      const yeastGrams = Math.round(restoredFlourGrams * 0.01);

      return [
        ...restoredIngredients,
        {
          id: createId(),
          ingredientName: "active dry yeast",
          quantity: yeastGrams,
          unit: "g",
          grams: yeastGrams,
          phase: starterIngredient.phase ?? "",
          bakerPercentage: 0,
          densityGPerMl: 0.43,
        },
      ];
    }
  };

  return { convertYeast };
};

export default useConvertYeast;
