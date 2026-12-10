import type { Recipe } from '../types/recipe';
import { canonicalName } from './ingredients';

export interface SmartDefault {
  id: string;
  /** Quiet muted note shown inline where helpful, e.g. "store-bought" or "frozen" */
  quietHint: string;
  /** Quietly simplified flowchart cell label when a recipe has a from-scratch step */
  cellLabelMatch?: RegExp;
  cellDefaultLabel?: string;
  /** Matching ingredient regex */
  ingredientMatch: RegExp;
  /** Grocery list friendly store-bought / frozen label */
  groceryLabel: string;
}

interface SmartDefaultRule {
  id: string;
  recipeMatch: RegExp;
  cellRequiredMatch?: RegExp;
  requireIngredientInLines?: boolean;
  quietHint: string;
  cellLabelMatch?: RegExp;
  cellDefaultLabel?: string;
  ingredientMatch: RegExp;
  groceryLabel: string;
}

/**
 * Quiet smart defaults assumed out of the box (no UI toggles or framework chrome):
 * - Store-bought noodles, pasta & gnocchi
 * - Frozen veggies & veggie mixes where possible
 * - Ready-made dumpling/gyoza wrappers & refrigerated dosa/idli batter
 * - Canned / pre-cooked beans & chickpeas
 */
const SMART_DEFAULT_RULES: SmartDefaultRule[] = [
  {
    id: 'noodles',
    recipeMatch: /\b(hakka|chow mein|noodles?|ramen|soba|udon|pad woon sen|glass noodles?|vermicelli|rice noodles?)\b/i,
    quietHint: 'store-bought',
    cellLabelMatch: /\b(make noodles)\b/i,
    cellDefaultLabel: 'boil store noodles',
    ingredientMatch: /\b(noodles?|ramen|soba|udon|vermicelli|hakka|chow mein)\b/i,
    groceryLabel: 'Store-bought noodles',
  },
  {
    id: 'pasta',
    recipeMatch: /\b(pasta|spaghetti|penne|fusilli|rigatoni|macaroni|fettuccine|linguine|lasagna|tortellini|ravioli)\b/i,
    quietHint: 'store-bought',
    ingredientMatch: /\b(pasta|spaghetti|penne|fusilli|rigatoni|macaroni|fettuccine|linguine|lasagna|tortellini|ravioli)\b/i,
    groceryLabel: 'Store-bought pasta',
  },
  {
    id: 'gnocchi',
    recipeMatch: /\bgnocchi\b/i,
    quietHint: 'store-bought / frozen',
    ingredientMatch: /\bgnocchi\b/i,
    groceryLabel: 'Store-bought / frozen gnocchi',
  },
  {
    id: 'wrappers',
    recipeMatch: /\b(gyoza|dumplings?|momo|wonton|samosa)\b/i,
    cellRequiredMatch: /\b(knead|wrapper|dough|roll|samosa)\b/i,
    quietHint: 'ready-made wrappers',
    cellLabelMatch: /\b(knead|roll wrappers|make dough|rest dough)\b/i,
    cellDefaultLabel: 'use ready wrappers',
    ingredientMatch: /\b(wonton|wrapper|samosa patti|gyoza)\b/i,
    groceryLabel: 'Store-bought wrappers',
  },
  {
    id: 'batter',
    recipeMatch: /\b(dosa|idli)\b/i,
    cellRequiredMatch: /\b(soak|grind|batter|ferment)\b/i,
    quietHint: 'ready batter ok',
    cellLabelMatch: /\b(soak & grind|grind batters|grind the batter)\b/i,
    cellDefaultLabel: 'use ready batter',
    ingredientMatch: /\b(dosa batter|idli batter|batter)\b/i,
    groceryLabel: 'Store-bought dosa / idli batter',
  },
  {
    id: 'frozen-mixed-veg',
    recipeMatch: /(?:mixed veg|fried rice|biryani|pulao|khichdi|upma|soup|hakka|noodles|chow mein|manchurian|cutlet|kebab|pav bhaji)/i,
    requireIngredientInLines: true,
    quietHint: 'frozen ok',
    ingredientMatch: /\b(mixed veg|peas|matar|carrots?|green beans|corn|sweetcorn)\b/i,
    groceryLabel: 'Frozen mixed vegetables',
  },
  {
    id: 'frozen-peas-corn',
    recipeMatch: /\b(peas|matar|corn|sweetcorn|edamame)\b/i,
    quietHint: 'frozen',
    ingredientMatch: /\b(peas|matar|corn|sweetcorn|edamame)\b/i,
    groceryLabel: 'Frozen peas / corn',
  },
  {
    id: 'frozen-greens',
    recipeMatch: /\b(spinach|palak|kale|fresh\s+methi|methi\s+leaves|fenugreek\s+leaves)\b/i,
    quietHint: 'frozen ok',
    ingredientMatch: /\b(spinach|palak|kale|fresh\s+methi|methi\s+leaves|fenugreek\s+leaves)\b/i,
    groceryLabel: 'Frozen chopped greens',
  },
  {
    id: 'frozen-crucifers-okra',
    recipeMatch: /\b(cauliflower|gobi|broccoli|okra|bhindi)\b/i,
    quietHint: 'frozen ok',
    ingredientMatch: /\b(cauliflower|gobi|broccoli|okra|bhindi)\b/i,
    groceryLabel: 'Frozen pre-cut florets / okra',
  },
  {
    id: 'canned-beans',
    recipeMatch: /\b(chickpeas?|chole|kabuli\s+chana|rajma|kidney\s+beans?|black\s+beans?|white\s+beans?|cannellini|pinto\s+beans?)\b/i,
    quietHint: 'canned / pre-cooked',
    cellLabelMatch: /\b(soak & boil)\b/i,
    cellDefaultLabel: 'rinse canned beans',
    ingredientMatch: /\b(chickpeas?|chole|kabuli\s+chana|rajma|kidney\s+beans?|black\s+beans?|white\s+beans?|cannellini|pinto\s+beans?)\b/i,
    groceryLabel: 'Canned / pre-cooked beans',
  },
];

export function getSmartDefaultsForRecipe(recipe: Recipe): SmartDefault[] {
  const linesBlob = recipe.lines.map(l => l.t).join(' ');
  const matchBlob = [recipe.title, linesBlob, ...recipe.cells.map(c => c.label)].join(' ');
  const cellsBlob = recipe.cells.map(c => c.label).join(' ');

  const out: SmartDefault[] = [];
  for (const rule of SMART_DEFAULT_RULES) {
    if (!rule.recipeMatch.test(matchBlob)) continue;
    if (rule.cellRequiredMatch && !rule.cellRequiredMatch.test(cellsBlob)) continue;
    if (rule.requireIngredientInLines && !rule.ingredientMatch.test(linesBlob)) continue;
    out.push({
      id: rule.id,
      quietHint: rule.quietHint,
      cellLabelMatch: rule.cellLabelMatch,
      cellDefaultLabel: rule.cellDefaultLabel,
      ingredientMatch: rule.ingredientMatch,
      groceryLabel: rule.groceryLabel,
    });
  }
  return out;
}

export function getDefaultCellLabel(cellLabel: string, defaults: SmartDefault[]): string {
  for (const d of defaults) {
    if (d.cellLabelMatch && d.cellDefaultLabel && d.cellLabelMatch.test(cellLabel)) {
      return d.cellDefaultLabel;
    }
  }
  return cellLabel;
}

export function getDefaultIngredientHint(ingredientText: string, defaults: SmartDefault[]): string | null {
  for (const d of defaults) {
    if (d.ingredientMatch.test(ingredientText)) return d.quietHint;
  }
  return null;
}

export function getDefaultGroceryMap(recipes: Recipe[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const r of recipes) {
    const defaults = getSmartDefaultsForRecipe(r);
    if (!defaults.length) continue;
    for (const line of r.lines) {
      if (line.h) continue;
      for (const d of defaults) {
        if (!d.ingredientMatch.test(line.t)) continue;
        const key = canonicalName(line.t) || line.t.toLowerCase().trim();
        if (key) map[key] = d.groceryLabel;
        break;
      }
    }
  }
  return map;
}
