import type { Recipe } from '../types/recipe';
import { pantryMatchForRecipe } from './ingredients';

export type CleanFat = 'Ghee' | 'Olive oil' | 'Butter' | 'Refined avocado oil' | 'None';
export type StoreChannel = 'tj-target' | 'jai-ho' | 'sprouts-safeway' | 'whole-foods';
export type SlotStatus = 'planned' | 'cooked' | 'passed' | 'eat-out' | 'office-lunch' | 'away';
export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export const DAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export type MealSlotType = 'morning' | 'lunch' | 'dinner';

export interface MealSlot {
  type: MealSlotType;
  recipeSlug: string | null;
  freeText?: string;
  status: SlotStatus;
  locked?: boolean;
  isWorkMealLeftover?: boolean;
}

export interface DayPlan {
  day: DayKey;
  slots: {
    morning?: MealSlot;
    lunch: MealSlot;
    dinner: MealSlot;
  };
}

export interface WeekPlan {
  weekOffset: number; // 0 = This week, 1 = Next week, -1 = Last week
  days: DayPlan[];
  notes: string;
}

export interface PlanSettings {
  people: number;
  cookingDays: DayKey[];
  officeDays: DayKey[]; // Night before an office day gets a mild-aroma Work Meal
  maxTimeMinutes: number | null; // 30 | 45 | 60 | null (Any)
  weeklyBudget: number;
  cheapestMode: boolean;
  usePantryFirst?: boolean;
  equipment: string[];
  zip: string;
}

export interface PantryItem {
  id: string;
  name: string;
  category: 'Clean Fats' | 'Spices & Dals' | 'Produce' | 'Dairy & Pantry';
  inStock: boolean;
}

export interface GroceryItem {
  id: string;
  name: string;
  count: number;
  recipes: string[];
  channel: StoreChannel;
  checked: boolean;
  manual?: boolean;
  inPantry?: boolean;
}

export interface RecipeEnrichment {
  cleanFat: CleanFat;
  costPerServing: number;
  timeMinutes: number;
  accompaniment: 'Chapatis' | 'Rice' | 'Chapatis or rice' | 'Complete meal' | 'Add-on' | 'Dessert' | 'Cocktail';
  /** Human-readable pairing suggestion for curries, dals, and sabzis (e.g. "Pair with quinoa, rice, or chapatis") */
  pairingLabel: string | null;
  /** Meal weight classification: Lunch prefers 'heavy', Dinner prefers 'light' */
  weight: 'light' | 'medium' | 'heavy';
  isWorkMeal: boolean;
  isMainCourse: boolean;
  difficulty: 'Easy' | 'Moderate' | 'Involved';
  itemCount: number;
  cleanupLevel: 'Light' | 'Moderate' | 'Multi-pan';
}

/**
 * Categories that are never scheduled as Lunch / Dinner main courses in the weekly planner.
 * (Snacks, chaats, desserts, cocktails, and chutneys/sides.)
 */
export const NON_MEAL_COLLECTIONS = new Set([
  'brunch',
  'desserts',
  'cocktails',
  'cocktails & drinks',
  'café',
  'cafe',
  'chutneys, raitas & sides',
  'indian breakfast & snacks',
  'starters',
  'salads & sides',
]);

/**
 * Categories eligible for Lunch / Dinner main courses (subject to dish-level guards below
 * for starters, dips, vadas, plain breads, plain rice, and side salads).
 */
export const MEAL_COLLECTIONS = new Set([
  'north indian',
  'paneer',
  'south indian',
  'asian',
  'italian & mediterranean',
  'mexican',
  'work meals',
  'breads & rice',
  'recipes to try',
]);

/**
 * Dish-level guard for items inside meal-eligible categories that aren't standalone
 * lunch/dinner main courses (e.g. Granola, Toasts, Bagels, Omelettes, Frittatas, Shakshuka,
 * Medu Vada, Maddur Vada, Paneer Tikka, Garlic Naan, Phulka, Jeera Rice, Hummus, Guacamole,
 * Miso Soup, Momo Pockets, Sweet Potato Fries).
 */
const NON_MEAL_TITLE_RE =
  /\b(granola|toasts?|bagels?|omelettes?|frittatas?|shakshuka|huevos rancheros|pancakes?|waffles?|muffins?|overnight oats|vadas?|pakoras?|pakode|samosas?|chaat|dhokla|kebabs?|kababs?|kaap|fries|momos?|dumplings?|spring rolls?|bhalla|papdi|bhel|kachori|chutneys?|raita|dips?|baba ganoush|guacamole|silken tofu|naan|phulkas?|rotis?|chapatis?|jeera rice|paneer tikka|miso soup|kachumber|greek salad|pear & blue cheese salad|house made italian sausage|rava upma|upma|poha|cheela|chilla|laddus?|halwa|cheesecakes?|brownies?|cookies?|gulab jamun|kheer|shrikhand|mysore pak|roll cake|martinis?|margaritas?|mojitos?|negronis?|cocktails?|mocktails?|lassi)\b/i;

const MORNING_TITLE_RE =
  /\b(omelette|frittata|shakshuka|toast|bagel|poha|upma|cheela|idli|dosa|pongal|paratha|oats|huevos|avocado|breakfast|brunch|sandwich)\b/i;

export function isMorningMeal(r: Recipe): boolean {
  const cols = (r.collections || []).map(c => c.trim().toLowerCase());
  if (cols.includes('desserts') || cols.includes('cocktails & drinks') || cols.includes('cocktails')) return false;
  if (cols.includes('brunch')) return true;
  if (MORNING_TITLE_RE.test(r.title)) return true;
  return false;
}

const INDIAN_COLLECTIONS = new Set([
  'north indian',
  'south indian',
  'paneer',
  'indian breakfast & snacks',
  'chutneys, raitas & sides',
]);

const STRONG_AROMA_TITLE_RE =
  /\b(masala|curry|paneer|dal|rajma|chole|sambar|rasam|dosa|idli|biryani|pulao|sabzi|baingan|bhindi|aloo gobi|malai kofta|palak|khichdi|paratha|tadka|kaddu|gojju|stew|chutney|raita|salmon|lox|lasooni|garlic)\b/i;

/**
 * Mild, packable, non-Indian dishes suitable for cooking the night before an office day
 * and packing for office lunch (no strong Indian spice/garlic aroma).
 */
export function isOfficeFriendlyMeal(r: Recipe): boolean {
  if (!isMainCourseMeal(r)) return false;
  const cols = (r.collections || []).map(c => c.trim().toLowerCase());
  if (cols.some(c => INDIAN_COLLECTIONS.has(c))) return false;
  if (STRONG_AROMA_TITLE_RE.test(r.title)) return false;
  if (cols.includes('work meals')) return true;
  // Also allow mild non-Indian salads, wraps, sandwiches, bowls, and pastas
  return /\b(salad|wrap|sandwich|bowl|pasta|gnocchi|tortellini|quesadilla|taco|risotto)\b/i.test(r.title);
}

/** Check whether a recipe can be cooked with the user's enabled kitchen equipment. */
export function matchesEquipment(r: Recipe, equipment: string[]): boolean {
  if (!equipment || equipment.length === 0) return true;
  const has = new Set(equipment.map(e => e.toLowerCase()));
  const text = `${r.title} ${(r.steps || []).join(' ')}`.toLowerCase();
  if (/\bslow cooker\b|\bcrockpot\b/.test(text) && !has.has('slow cooker')) return false;
  if (/\bair fryer\b|\bair-fry\b/.test(text) && !has.has('air fryer')) return false;
  if (/\bpressure cook\b|\binstant pot\b|\bwhistle/.test(text) && !has.has('pressure cooker')) return false;
  if (/\bpreheat\b|\boven\b|\bbake at\b|\bbroil\b/.test(text) && !has.has('oven')) return false;
  if (/\bblender\b|\bfood processor\b/.test(text) && !has.has('blender')) return false;
  return true;
}

/** Returns the next day key if `day` is the evening before an office day, else null. */
export function getNextOfficeDay(day: DayKey, officeDays: DayKey[]): DayKey | null {
  const idx = DAYS.indexOf(day);
  if (idx < 0) return null;
  const nextDay = DAYS[(idx + 1) % 7];
  return officeDays.includes(nextDay) ? nextDay : null;
}

export function isMainCourseMeal(r: Recipe): boolean {
  const cols = (r.collections || []).map(c => c.trim().toLowerCase());
  if (cols.some(c => NON_MEAL_COLLECTIONS.has(c))) return false;

  const title = r.title.trim().toLowerCase();
  // Plain hummus dip is an add-on, but "Hummus & Roasted Vegetable Wraps" is a Work Meal
  if (title === 'hummus' || (/\bhummus\b/.test(title) && !/\b(wraps?|bowls?|sandwich(?:es)?|plates?)\b/.test(title))) {
    return false;
  }
  if (NON_MEAL_TITLE_RE.test(title)) return false;

  return true;
}

const JAI_HO_KEYWORDS = [
  'paneer', 'curry leave', 'sabudana', 'poha', 'urad dal', 'toor dal', 'chana dal', 'moong dal',
  'idli', 'dosa', 'tamarind', 'jaggery', 'besan', 'mustard seed', 'hing', 'asafoetida',
  'amchur', 'methi', 'fenugreek', 'chaat masala', 'sev', 'papdi', 'rice flour', 'rava',
  'semolina', 'ghee', 'garam masala', 'kashmiri', 'turmeric', 'cumin seed', 'ajwain',
  'cardamom', 'kasuri', 'biryani', 'sambar', 'rasam', 'chole', 'rajma', 'atta', 'brinjal',
  'bhindi', 'okra', 'byadgi', 'guntur', 'sattu', 'khoya', 'pav', 'farsan', 'matki', 'sendha'
];

const SPROUTS_KEYWORDS = [
  'avocado oil', 'shiitake', 'portobello', 'gochujang', 'kimchi', 'tahini', 'pomegranate molasses',
  'aleppo', 'sumac', 'galangal', 'lemongrass', 'kaffir', 'kombu', 'wakame', 'miso', 'soba',
  'filo', 'halloumi', 'puy', 'arborio', 'ricotta', 'burrata', 'zhoug', 'tequila', 'vodka',
  'bourbon', 'cointreau', 'kahlua', 'bitters', 'agave'
];

export const DEFAULT_PANTRY: PantryItem[] = [
  { id: 'p-ghee', name: 'Ghee', category: 'Clean Fats', inStock: true },
  { id: 'p-olive', name: 'Olive oil', category: 'Clean Fats', inStock: true },
  { id: 'p-butter', name: 'Butter', category: 'Clean Fats', inStock: true },
  { id: 'p-avo', name: 'Refined avocado oil', category: 'Clean Fats', inStock: true },
  { id: 'p-atta', name: 'Whole wheat flour (atta)', category: 'Spices & Dals', inStock: true },
  { id: 'p-rice', name: 'Basmati & sona masoori rice', category: 'Spices & Dals', inStock: true },
  { id: 'p-toor', name: 'Toor dal', category: 'Spices & Dals', inStock: true },
  { id: 'p-urad', name: 'Urad dal', category: 'Spices & Dals', inStock: true },
  { id: 'p-spices', name: 'Turmeric, cumin, coriander, garam masala', category: 'Spices & Dals', inStock: true },
  { id: 'p-salt', name: 'Salt & black pepper', category: 'Spices & Dals', inStock: true },
  { id: 'p-onion', name: 'Onions', category: 'Produce', inStock: true },
  { id: 'p-garlic', name: 'Garlic & ginger', category: 'Produce', inStock: true },
  { id: 'p-tomato', name: 'Tomatoes', category: 'Produce', inStock: false },
  { id: 'p-paneer', name: 'Paneer', category: 'Dairy & Pantry', inStock: false },
  { id: 'p-curd', name: 'Curd / Greek yogurt', category: 'Dairy & Pantry', inStock: true },
  { id: 'p-eggs', name: 'Eggs', category: 'Dairy & Pantry', inStock: true },
];

export const DEFAULT_PLAN_SETTINGS: PlanSettings = {
  people: 2,
  cookingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sun'],
  officeDays: ['Tue', 'Thu'],
  maxTimeMinutes: null,
  weeklyBudget: 85,
  cheapestMode: false,
  equipment: ['Stove', 'Oven', 'Air fryer', 'Pressure cooker', 'Blender'],
  zip: '94118',
};

export function enrichRecipe(r: Recipe): RecipeEnrichment {
  const cols = (r.collections || []).join(' ').toLowerCase();
  const text = `${r.title} ${r.serves || ''} ${(r.steps || []).join(' ')}`.toLowerCase();

  // Clean Fat System (Section 20 — 4 fats only, zero seed oils)
  let cleanFat: CleanFat = 'Ghee';
  if (cols.includes('cocktail') || /no cook|salad|chutney|raita|guacamole|hummus|baba ganoush|spring roll/.test(text)) {
    cleanFat = /olive oil/.test(text) ? 'Olive oil' : 'None';
  } else if (/deep-fry|deep fry|pakora|samosa|vada|bhalla|gulab jamun|crispy/.test(text)) {
    cleanFat = 'Refined avocado oil';
  } else if (cols.includes('dessert') || /bake|cake|brownie|cookie|cheesecake|pastry|butter/.test(text)) {
    cleanFat = cols.includes('dessert') && /ghee|laddu|halwa|mysore/.test(text) ? 'Ghee' : 'Butter';
  } else if (cols.includes('italian') || cols.includes('mediterranean') || cols.includes('work meals') || /roast|pasta|focaccia|shakshuka/.test(text)) {
    cleanFat = 'Olive oil';
  } else {
    cleanFat = 'Ghee';
  }

  // Parse total time
  let timeMinutes = 30;
  const mins = [...(r.serves || '').matchAll(/(\d+)\s*(?:–\s*(\d+))?\s*min/gi)];
  if (mins.length) {
    timeMinutes = mins.reduce((sum, m) => sum + parseInt(m[2] || m[1], 10), 0);
  } else if (/1 hour/.test(r.serves || '')) {
    timeMinutes = 60;
  } else if (cols.includes('cocktail')) {
    timeMinutes = 5;
  }

  // Deterministic realistic SF Inner Richmond cost/serving estimate
  let hash = 0;
  for (let i = 0; i < r.slug.length; i++) hash = (hash * 31 + r.slug.charCodeAt(i)) % 1000;
  const baseCost = cols.includes('paneer') || /salmon|feta|goat cheese|avocado|cashew/.test(text)
    ? 3.6 + (hash % 180) / 100
    : cols.includes('cocktail')
      ? 4.2 + (hash % 140) / 100
      : 2.15 + (hash % 160) / 100;
  const costPerServing = Math.round(baseCost * 100) / 100;

  // Accompaniment & curry/sabzi pairing (quinoa, rice, or chapatis)
  const lowerTitle = r.title.toLowerCase();
  let accompaniment: RecipeEnrichment['accompaniment'] = 'Complete meal';
  let pairingLabel: string | null = null;
  if (cols.includes('cocktail')) accompaniment = 'Cocktail';
  else if (cols.includes('dessert')) accompaniment = 'Dessert';
  else if (cols.includes('chutney') || /dip|fries|silken tofu|pakora|samosa|kaap|kebab|hummus|baba ganoush|miso|spring roll|guacamole/.test(lowerTitle)) {
    accompaniment = 'Add-on';
  } else if (cols.includes('paneer') || /\b(baingan|dal makhani|aloo gobi|bhindi|malai kofta|palak|kaddu|sabzi|masala|tikka|ghee roast|afghani)\b/.test(lowerTitle)) {
    accompaniment = 'Chapatis';
    pairingLabel = 'Pair with chapatis, quinoa, or rice';
  } else if (/\b(curry|stew|gojju|sambar|rasam|rajma|tom kha|chole|dal tadka|dal|kadhi|korma)\b/.test(lowerTitle)) {
    accompaniment = 'Rice';
    pairingLabel = 'Pair with rice, quinoa, or chapatis';
  }

  // Meal weight: Lunch prefers heavier/heartier dishes; Dinner prefers lighter dishes
  const HEAVY_RE =
    /\b(biryani|pulao|paneer|dal makhani|chole|rajma|malai kofta|paratha|risotto|pasta bake|lasagna|parmigiana|burrito bowl|pad thai|curry|gnocchi|tortellini|quesadilla|spanakopita|pesto pasta|protein pasta|roasted tomato pasta|fried rice|mapo tofu)\b/i;
  const LIGHT_RE =
    /\b(soup|salad|khichdi|rasam|dosa|idli|cheela|wrap|sandwich|frittata|shakshuka|omelette|toast|bagel|soba|tacos?|upma|poha|pongal|stew|sabzi|bhindi|aloo gobi|baingan|kaddu|bowl)\b/i;

  let weight: RecipeEnrichment['weight'] = 'medium';
  if (LIGHT_RE.test(lowerTitle) && !/\b(burrito bowl|pasta bake|paneer butter|dal makhani)\b/i.test(lowerTitle)) {
    weight = 'light';
  } else if (HEAVY_RE.test(lowerTitle) || cols.includes('paneer') || timeMinutes >= 45) {
    weight = 'heavy';
  }

  const isWorkMeal = cols.includes('work meals');
  const isMainCourse = isMainCourseMeal(r);

  // Effort upfront stats: itemCount, difficulty, cleanupLevel
  const itemCount = (r.lines || []).filter(l => !l.h).length;
  const stepCount = (r.steps || []).length;
  const tracks = r.tracks || 1;

  let difficulty: RecipeEnrichment['difficulty'] = 'Moderate';
  if (cols.includes('cocktail') || (timeMinutes <= 25 && stepCount <= 5 && tracks <= 1)) {
    difficulty = 'Easy';
  } else if (timeMinutes >= 50 || stepCount >= 9 || tracks >= 3 || /ferment|knead|deep-fry|deep fry|dum|biryani|clarify/.test(text)) {
    difficulty = 'Involved';
  }

  let cleanupLevel: RecipeEnrichment['cleanupLevel'] = 'Moderate';
  const usesBlender = /blend|puree|food processor|grind/.test(text);
  const usesOven = /oven|bake|roast|broil/.test(text);
  const usesDeepFry = /deep-fry|deep fry|fry in oil/.test(text);
  const usesTadka = /tadka|tempering/.test(text);
  if (cols.includes('cocktail') || (tracks <= 1 && !usesBlender && !usesDeepFry && stepCount <= 5)) {
    cleanupLevel = 'Light';
  } else if (tracks >= 3 || usesDeepFry || (usesBlender && (usesOven || usesTadka)) || stepCount >= 9) {
    cleanupLevel = 'Multi-pan';
  }

  return {
    cleanFat,
    costPerServing,
    timeMinutes,
    accompaniment,
    pairingLabel,
    weight,
    isWorkMeal,
    isMainCourse,
    difficulty,
    itemCount,
    cleanupLevel,
  };
}

export function routeIngredientChannel(line: string): StoreChannel {
  const t = line.toLowerCase();
  if (JAI_HO_KEYWORDS.some(k => t.includes(k))) return 'jai-ho';
  if (SPROUTS_KEYWORDS.some(k => t.includes(k))) return 'sprouts-safeway';
  return 'tj-target';
}

export function getWeekDateLabel(offset: number): string {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = (day === 0 ? -6 : 1 - day) + offset * 7;
  const mon = new Date(now);
  mon.setDate(now.getDate() + diffToMon);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (offset === 0) return `This week · ${fmt(mon)} – ${fmt(sun)}`;
  if (offset === 1) return `Next week · ${fmt(mon)} – ${fmt(sun)}`;
  if (offset === -1) return `Last week · ${fmt(mon)} – ${fmt(sun)}`;
  return `${fmt(mon)} – ${fmt(sun)}`;
}

/** ISO date (YYYY-MM-DD) of the Monday for a week offset relative to today */
export function getWeekMonday(offset: number): string {
  const now = new Date();
  const day = now.getDay();
  const mon = new Date(now);
  mon.setDate(now.getDate() + (day === 0 ? -6 : 1 - day) + offset * 7);
  return `${mon.getFullYear()}-${String(mon.getMonth() + 1).padStart(2, '0')}-${String(mon.getDate()).padStart(2, '0')}`;
}

/** Deterministic string hash -> [0, 1) */
function hashUnit(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

export function generateWeekPlan(
  recipes: Recipe[],
  settings: PlanSettings,
  ratings: Record<string, 'up' | 'down'>,
  weekOffset: number,
  existing?: WeekPlan,
  inKitchen?: (key: string) => boolean
): WeekPlan {
  const mainPool = recipes.filter(r => {
    if (!isMainCourseMeal(r)) return false;
    const e = enrichRecipe(r);
    if (e.accompaniment === 'Dessert' || e.accompaniment === 'Cocktail' || e.accompaniment === 'Add-on') return false;
    if (ratings[r.slug] === 'down') return false;
    if (!matchesEquipment(r, settings.equipment)) return false;
    return true;
  });

  const dinnerEligible = settings.maxTimeMinutes
    ? mainPool.filter(r => enrichRecipe(r).timeMinutes <= settings.maxTimeMinutes!)
    : mainPool;

  // Mild, non-Indian Work Meals for evenings before office days
  const strictWorkPool = dinnerEligible.filter(r => enrichRecipe(r).isWorkMeal && isOfficeFriendlyMeal(r));
  const broadWorkPool = dinnerEligible.filter(r => isOfficeFriendlyMeal(r));
  const workPool = strictWorkPool.length ? strictWorkPool : broadWorkPool.length ? broadWorkPool : dinnerEligible;

  const homeDinnerPool = dinnerEligible.filter(r => !enrichRecipe(r).isWorkMeal);
  // Lunch = generally heavier/heartier meals; Dinner = generally lighter meals
  const heavyLunchPool = mainPool.filter(r => enrichRecipe(r).weight !== 'light');
  const lightDinnerPool = homeDinnerPool.filter(r => enrichRecipe(r).weight !== 'heavy');

  const sortPool = (pool: Recipe[]) => {
    const copy = [...pool];
    const seed = existing ? `${Math.random()}` : `${getWeekMonday(weekOffset)}`;
    if (settings.usePantryFirst && inKitchen) {
      const scores = new Map(
        copy.map(r => {
          const pm = pantryMatchForRecipe(r, inKitchen);
          const jitter = hashUnit(`${seed}:${r.slug}`) * 8;
          const upBoost = ratings[r.slug] === 'up' ? 10 : 0;
          return [r.slug, pm.pct + upBoost - jitter];
        })
      );
      copy.sort((a, b) => scores.get(b.slug)! - scores.get(a.slug)!);
    } else if (settings.cheapestMode) {
      copy.sort((a, b) => enrichRecipe(a).costPerServing - enrichRecipe(b).costPerServing);
    } else {
      // Stable per-week shuffle with rating boost. A fresh plan for the same week is always identical
      // (so reloads don't reshuffle); an explicit rebuild (existing passed) gets a new random seed.
      const key = (slug: string) => hashUnit(`${seed}:${slug}`) + (ratings[slug] === 'up' ? -0.35 : 0);
      const keys = new Map(copy.map(r => [r.slug, key(r.slug)]));
      copy.sort((a, b) => keys.get(a.slug)! - keys.get(b.slug)!);
    }
    return copy;
  };

  const workQueue = sortPool(workPool.length ? workPool : mainPool);
  const lunchQueue = sortPool(heavyLunchPool.length ? heavyLunchPool : mainPool);
  const dinnerQueue = sortPool(lightDinnerPool.length ? lightDinnerPool : homeDinnerPool.length ? homeDinnerPool : dinnerEligible.length ? dinnerEligible : mainPool);
  const used = new Set<string>();

  const pickNext = (queue: Recipe[], fallback: Recipe[] = mainPool): string | null => {
    const found = queue.find(r => !used.has(r.slug)) || fallback.find(r => !used.has(r.slug)) || queue[0];
    if (found) used.add(found.slug);
    return found ? found.slug : null;
  };

  // Pre-build empty days or preserve locked slots (skip all breakfast / morning auto-scheduling!)
  const days: DayPlan[] = DAYS.map((day, idx) => {
    const prevDay = existing?.days[idx];
    return {
      day,
      slots: {
        morning: prevDay?.slots.morning?.locked
          ? prevDay.slots.morning
          : { type: 'morning', recipeSlug: null, status: 'planned' },
        lunch: prevDay?.slots.lunch.locked
          ? prevDay.slots.lunch
          : { type: 'lunch', recipeSlug: null, status: 'planned' },
        dinner: prevDay?.slots.dinner.locked
          ? prevDay.slots.dinner
          : { type: 'dinner', recipeSlug: null, status: 'planned' },
      },
    };
  });

  // Preserve any already-locked recipe slugs so we don't duplicate them
  days.forEach(d => {
    if (d.slots.lunch.locked && d.slots.lunch.recipeSlug) used.add(d.slots.lunch.recipeSlug);
    if (d.slots.dinner.locked && d.slots.dinner.recipeSlug) used.add(d.slots.dinner.recipeSlug);
  });

  const WEEKDAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const WEEKENDS: DayKey[] = ['Sat', 'Sun'];
  const dayByKey = new Map(days.map(d => [d.day, d]));

  // Pass 1 (Highest Priority): Office Days rule — evening before an office day is a mild-aroma Work Meal,
  // and the office day's lunch is the second portion (cook once, eat twice!)
  DAYS.forEach((day, idx) => {
    if (settings.officeDays.includes(day)) {
      const prevIdx = (idx - 1 + 7) % 7;
      if (!days[prevIdx].slots.dinner.locked) {
        const wmSlug = pickNext(workQueue);
        days[prevIdx].slots.dinner = { type: 'dinner', recipeSlug: wmSlug, status: 'planned' };
        if (!days[idx].slots.lunch.locked) {
          days[idx].slots.lunch = {
            type: 'lunch',
            recipeSlug: wmSlug,
            status: 'office-lunch',
            isWorkMealLeftover: true,
          };
        }
      }
    }
  });

  // Pass 2 (High Priority): Remaining Weekday Dinners (Mon–Fri)
  for (const key of WEEKDAYS) {
    const d = dayByKey.get(key)!;
    const isCooking = settings.cookingDays.includes(d.day);
    if (!d.slots.dinner.locked && !d.slots.dinner.recipeSlug) {
      if (isCooking) {
        d.slots.dinner = { type: 'dinner', recipeSlug: pickNext(dinnerQueue, mainPool), status: 'planned' };
      } else {
        d.slots.dinner = { type: 'dinner', recipeSlug: null, freeText: 'Buy from outside', status: 'eat-out' };
      }
    }
  }

  // Pass 3 (High Priority): Weekday WFH Lunches (Mon–Fri non-office days)
  for (const key of WEEKDAYS) {
    const d = dayByKey.get(key)!;
    if (!d.slots.lunch.locked && !d.slots.lunch.recipeSlug && d.slots.lunch.status === 'planned') {
      d.slots.lunch = { type: 'lunch', recipeSlug: pickNext(lunchQueue, mainPool), status: 'planned' };
    }
  }

  // Pass 4 (Lower Priority): Weekends (Sat–Sun) — fill dinners if cooking, keep weekend lunches flexible unless cooking
  for (const key of WEEKENDS) {
    const d = dayByKey.get(key)!;
    const isCooking = settings.cookingDays.includes(d.day);
    if (!d.slots.dinner.locked && !d.slots.dinner.recipeSlug) {
      if (isCooking) {
        d.slots.dinner = { type: 'dinner', recipeSlug: pickNext(dinnerQueue, mainPool), status: 'planned' };
      } else {
        d.slots.dinner = { type: 'dinner', recipeSlug: null, freeText: 'Weekend flexible', status: 'eat-out' };
      }
    }
    if (!d.slots.lunch.locked && !d.slots.lunch.recipeSlug && d.slots.lunch.status === 'planned') {
      if (isCooking) {
        d.slots.lunch = { type: 'lunch', recipeSlug: pickNext(lunchQueue, mainPool), status: 'planned' };
      } else {
        d.slots.lunch = { type: 'lunch', recipeSlug: null, freeText: 'Weekend flexible', status: 'eat-out' };
      }
    }
  }

  return {
    weekOffset,
    days,
    notes: existing?.notes ?? '',
  };
}

/* ============================================================================
   COUPLE SWIPE — OFFICE-PLAN DECK BUILDER & SUNDAY MATCH-TO-WEEK ORGANIZER
   ============================================================================ */

export interface WeekSlotTargets {
  workMealDinners: number;
  weekdayDinners: number;
  weekdayWfhLunches: number;
  totalWeekdayUnique: number;
  weekendSlots: number;
}

/** How many unique Lunch & Dinner recipes are needed to cover the week (zero breakfasts, weekdays first). */
export function computeWeekSlotTargets(settings: PlanSettings): WeekSlotTargets {
  const WEEKDAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const officeSet = new Set(settings.officeDays);
  const cookingSet = new Set(settings.cookingDays);

  // Every office day consumes 1 Work Meal cooked the evening before (covers both that dinner + next-day office lunch)
  const officeEveDays = new Set<DayKey>();
  DAYS.forEach((day, idx) => {
    if (officeSet.has(day)) {
      officeEveDays.add(DAYS[(idx - 1 + 7) % 7]);
    }
  });
  const workMealDinners = officeEveDays.size;

  // Remaining Mon-Fri dinners that aren't already office-eve Work Meals
  const weekdayDinners = WEEKDAYS.filter(d => !officeEveDays.has(d) && cookingSet.has(d)).length;
  // Mon-Fri WFH lunches (non-office weekdays)
  const weekdayWfhLunches = WEEKDAYS.filter(d => !officeSet.has(d)).length;

  const weekendDinners = (['Sat', 'Sun'] as DayKey[]).filter(d => !officeEveDays.has(d) && cookingSet.has(d)).length;
  const weekendLunches = (['Sat', 'Sun'] as DayKey[]).filter(d => !officeSet.has(d) && cookingSet.has(d)).length;

  return {
    workMealDinners,
    weekdayDinners,
    weekdayWfhLunches,
    totalWeekdayUnique: workMealDinners + weekdayDinners + weekdayWfhLunches,
    weekendSlots: weekendDinners + weekendLunches,
  };
}

/**
 * Builds a curated Lunch & Dinner swipe deck (zero breakfasts, zero desserts/drinks/starters):
 *  - Leads with mild-aroma Work Meals proportional to Office Days
 *  - Interleaves categories so consecutive cards feel fresh & varied
 *  - Sizes to ~40 cards so two partners comfortably reach all weekday matches
 */
export function buildSwipeDeck(
  allRecipes: Recipe[],
  settings: PlanSettings,
  excludeSlugs: Set<string> = new Set(),
  targetCount = 40,
  seed = `${Date.now()}`
): string[] {
  const eligible = allRecipes.filter(r => {
    if (excludeSlugs.has(r.slug)) return false;
    if (!isMainCourseMeal(r)) return false;
    if (!matchesEquipment(r, settings.equipment)) return false;
    return true;
  });

  const seededSort = (list: Recipe[]) =>
    [...list].sort((a, b) => hashUnit(`${seed}:${a.slug}`) - hashUnit(`${seed}:${b.slug}`));

  const workPool = seededSort(eligible.filter(r => isOfficeFriendlyMeal(r)));
  const generalPool = seededSort(eligible.filter(r => !isOfficeFriendlyMeal(r)));

  // Interleave categories for variety
  const interleaveByCategory = (list: Recipe[]): Recipe[] => {
    const buckets = new Map<string, Recipe[]>();
    for (const r of list) {
      const cat = r.collections[0] || 'Other';
      const arr = buckets.get(cat) || [];
      arr.push(r);
      buckets.set(cat, arr);
    }
    const keys = [...buckets.keys()];
    const out: Recipe[] = [];
    let added = true;
    while (added) {
      added = false;
      for (const k of keys) {
        const arr = buckets.get(k)!;
        if (arr.length) {
          out.push(arr.shift()!);
          added = true;
        }
      }
    }
    return out;
  };

  const targets = computeWeekSlotTargets(settings);
  const desiredWorkCount = Math.min(workPool.length, Math.max(8, targets.workMealDinners * 4));
  const selectedWork = interleaveByCategory(workPool).slice(0, desiredWorkCount);
  const workSlugs = new Set(selectedWork.map(r => r.slug));
  const restInterleaved = interleaveByCategory([...generalPool, ...workPool.filter(r => !workSlugs.has(r.slug))]);

  // Weave Work Meals cleanly throughout the first ~24 cards so partners match Office-Eve dishes early
  // without feeling like 12 identical work meals in a row
  const deck: string[] = [];
  let wi = 0;
  let gi = 0;
  while (deck.length < targetCount && (wi < selectedWork.length || gi < restInterleaved.length)) {
    if (wi < selectedWork.length && (deck.length % 3 === 0 || gi >= restInterleaved.length)) {
      deck.push(selectedWork[wi++].slug);
    } else if (gi < restInterleaved.length) {
      deck.push(restInterleaved[gi++].slug);
    }
  }
  return deck;
}

export interface OrganizedMatchResult {
  plan: WeekPlan;
  usedSlugs: string[];
  unusedMatches: string[];
  weekdayFilled: number;
  weekdayTarget: number;
  workMealsFilled: number;
  workMealsTarget: number;
}

/**
 * Organizes a week's Lunch & Dinner plan directly from the couple's mutual matches.
 * Zero breakfasts. Strict priority:
 *   1. Office-Eve Work Meal Dinners -> Next-Day Office Lunches
 *   2. Remaining Weekday Dinners (Mon–Fri)
 *   3. Weekday WFH Lunches (Mon–Fri)
 *   4. Optional Weekend Dinners & Lunches (Sat–Sun) only if extra matches remain
 */
export function organizeWeekFromMatches(
  matchedSlugs: string[],
  superCraveSlugs: Set<string>,
  allRecipes: Recipe[],
  settings: PlanSettings,
  weekOffset = 1,
  existing?: WeekPlan | null
): OrganizedMatchResult {
  const bySlug = new Map(allRecipes.map(r => [r.slug, r]));
  const matchedRecipes = matchedSlugs
    .map(s => bySlug.get(s))
    .filter((r): r is Recipe => !!r);

  // Rank Super-Craves ahead of regular mutual matches
  const rank = (list: Recipe[]) =>
    [...list].sort((a, b) => {
      const sa = superCraveSlugs.has(a.slug) ? 0 : 1;
      const sb = superCraveSlugs.has(b.slug) ? 0 : 1;
      return sa - sb;
    });

  const workMatches = rank(matchedRecipes.filter(r => isOfficeFriendlyMeal(r)));
  const dinnerMatches = rank(
    matchedRecipes.filter(r => enrichRecipe(r).weight !== 'heavy')
  );
  const lunchMatches = rank(
    matchedRecipes.filter(r => enrichRecipe(r).weight === 'heavy' || enrichRecipe(r).weight === 'medium')
  );
  const allRanked = rank(matchedRecipes);

  const used = new Set<string>();
  const pickFrom = (...queues: Recipe[][]): string | null => {
    for (const q of queues) {
      const found = q.find(r => !used.has(r.slug));
      if (found) {
        used.add(found.slug);
        return found.slug;
      }
    }
    return null;
  };

  const days: DayPlan[] = DAYS.map((day, idx) => {
    const prevDay = existing?.days[idx];
    return {
      day,
      slots: {
        morning: prevDay?.slots.morning?.locked
          ? prevDay.slots.morning
          : { type: 'morning', recipeSlug: null, status: 'planned' },
        lunch: { type: 'lunch', recipeSlug: null, status: 'planned' },
        dinner: { type: 'dinner', recipeSlug: null, status: 'planned' },
      },
    };
  });

  const WEEKDAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const WEEKENDS: DayKey[] = ['Sat', 'Sun'];
  const dayByKey = new Map(days.map(d => [d.day, d]));

  let workMealsTarget = 0;
  let workMealsFilled = 0;

  // Pass 1: Office-Eve Work Meal Dinners -> Next-Day Office Lunches
  DAYS.forEach((day, idx) => {
    if (settings.officeDays.includes(day)) {
      workMealsTarget++;
      const prevIdx = (idx - 1 + 7) % 7;
      const slug = pickFrom(workMatches, allRanked);
      if (slug) {
        workMealsFilled++;
        days[prevIdx].slots.dinner = { type: 'dinner', recipeSlug: slug, status: 'planned' };
        days[idx].slots.lunch = {
          type: 'lunch',
          recipeSlug: slug,
          status: 'office-lunch',
          isWorkMealLeftover: true,
        };
      }
    }
  });

  // Pass 2: Remaining Weekday Dinners (Mon–Fri)
  for (const key of WEEKDAYS) {
    const d = dayByKey.get(key)!;
    if (!d.slots.dinner.recipeSlug) {
      if (settings.cookingDays.includes(d.day)) {
        const slug = pickFrom(dinnerMatches, allRanked);
        if (slug) d.slots.dinner = { type: 'dinner', recipeSlug: slug, status: 'planned' };
      } else {
        d.slots.dinner = { type: 'dinner', recipeSlug: null, freeText: 'Buy from outside', status: 'eat-out' };
      }
    }
  }

  // Pass 3: Weekday WFH Lunches (Mon–Fri non-office days)
  for (const key of WEEKDAYS) {
    const d = dayByKey.get(key)!;
    if (!d.slots.lunch.recipeSlug && d.slots.lunch.status === 'planned') {
      const slug = pickFrom(lunchMatches, allRanked);
      if (slug) d.slots.lunch = { type: 'lunch', recipeSlug: slug, status: 'planned' };
    }
  }

  // Pass 4: Optional Weekends (Sat–Sun) — ONLY filled if leftover matches remain
  for (const key of WEEKENDS) {
    const d = dayByKey.get(key)!;
    if (!d.slots.dinner.recipeSlug) {
      const slug = settings.cookingDays.includes(d.day) ? pickFrom(dinnerMatches, allRanked) : null;
      if (slug) {
        d.slots.dinner = { type: 'dinner', recipeSlug: slug, status: 'planned' };
      } else {
        d.slots.dinner = { type: 'dinner', recipeSlug: null, freeText: 'Weekend flexible', status: 'eat-out' };
      }
    }
    if (!d.slots.lunch.recipeSlug && d.slots.lunch.status === 'planned') {
      const slug = settings.cookingDays.includes(d.day) ? pickFrom(lunchMatches, allRanked) : null;
      if (slug) {
        d.slots.lunch = { type: 'lunch', recipeSlug: slug, status: 'planned' };
      } else {
        d.slots.lunch = { type: 'lunch', recipeSlug: null, freeText: 'Weekend flexible', status: 'eat-out' };
      }
    }
  }

  const targets = computeWeekSlotTargets(settings);
  let weekdayFilled = 0;
  for (const key of WEEKDAYS) {
    const d = dayByKey.get(key)!;
    if (d.slots.dinner.recipeSlug) weekdayFilled++;
    if (d.slots.lunch.recipeSlug && !d.slots.lunch.isWorkMealLeftover) weekdayFilled++;
  }
  // Include Sun night Work Meal if Mon is an office day
  if (settings.officeDays.includes('Mon') && dayByKey.get('Sun')!.slots.dinner.recipeSlug) {
    weekdayFilled++;
  }

  return {
    plan: {
      weekOffset,
      days,
      notes: existing?.notes ?? '',
    },
    usedSlugs: [...used],
    unusedMatches: matchedSlugs.filter(s => !used.has(s)),
    weekdayFilled: Math.min(weekdayFilled, targets.totalWeekdayUnique),
    weekdayTarget: targets.totalWeekdayUnique,
    workMealsFilled,
    workMealsTarget,
  };
}

/**
 * Smart "Surprise Me" picker: inspects every dish in the current week plan AND your Plan settings
 * (Office Days -> mild non-Indian Work Meal on office-prep dinners & office lunches, equipment,
 * dinner time cap, heavier lunches vs lighter dinners, and cuisine/ingredient balance).
 */
export function pickComplementaryDish(
  plan: WeekPlan,
  day: DayKey,
  slotType: MealSlotType,
  allRecipes: Recipe[],
  bySlug: Record<string, Recipe>,
  settings: PlanSettings
): Recipe | null {
  const inWeekSlugs = new Set<string>();
  const weekCuisineCounts = new Map<string, number>();
  const weekBaseCounts = new Map<string, number>();
  const sameDayCuisines = new Set<string>();
  const sameDayBases = new Set<string>();

  const isOfficePrepDinner = slotType === 'dinner' && getNextOfficeDay(day, settings.officeDays) !== null;
  const isOfficeLunch = slotType === 'lunch' && settings.officeDays.includes(day);
  const needsOfficeFriendly = isOfficePrepDinner || isOfficeLunch;

  const heroBase = (r: Recipe): string | null => {
    const t = r.title.toLowerCase();
    if (/paneer/.test(t)) return 'paneer';
    if (/pasta|gnocchi|tortellini|risotto/.test(t)) return 'pasta';
    if (/dosa|idli|pongal|upma/.test(t)) return 'south-batter';
    if (/dal|rajma|chole|lentil/.test(t)) return 'legume';
    if (/noodle|fried rice|pad thai|soba|tofu|momo|gyoza/.test(t)) return 'asian';
    if (/taco|burrito|quesadilla/.test(t)) return 'mexican';
    if (/soup/.test(t)) return 'soup';
    if (/salad/.test(t)) return 'salad';
    return null;
  };

  for (const d of plan.days) {
    for (const sk of ['morning', 'lunch', 'dinner'] as const) {
      const slug = d.slots[sk]?.recipeSlug;
      if (!slug) continue;
      inWeekSlugs.add(slug);
      const r = bySlug[slug];
      if (!r) continue;
      if (d.day === day && sk === slotType) continue; // exclude the slot being replaced
      const col = r.collections[0] || '';
      const base = heroBase(r);
      if (col) weekCuisineCounts.set(col, (weekCuisineCounts.get(col) || 0) + 1);
      if (base) weekBaseCounts.set(base, (weekBaseCounts.get(base) || 0) + 1);
      if (d.day === day) {
        if (col) sameDayCuisines.add(col);
        if (base) sameDayBases.add(base);
      }
    }
  }

  const currentSlug = plan.days.find(d => d.day === day)?.slots[slotType]?.recipeSlug;
  const eligible = allRecipes.filter(r => {
    if (r.slug === currentSlug) return false;
    if (!matchesEquipment(r, settings.equipment)) return false;
    if (slotType === 'morning') return isMorningMeal(r);
    if (needsOfficeFriendly) {
      if (!isOfficeFriendlyMeal(r)) return false;
      if (slotType === 'dinner' && settings.maxTimeMinutes && enrichRecipe(r).timeMinutes > settings.maxTimeMinutes) return false;
      return true;
    }
    if (!isMainCourseMeal(r)) return false;
    if (slotType === 'dinner' && settings.maxTimeMinutes && enrichRecipe(r).timeMinutes > settings.maxTimeMinutes) return false;
    return true;
  });

  const pool = eligible.length
    ? eligible
    : allRecipes.filter(r => r.slug !== currentSlug && (needsOfficeFriendly ? isOfficeFriendlyMeal(r) : true));
  if (!pool.length) return null;

  const scored = pool.map(r => {
    const e = enrichRecipe(r);
    const col = r.collections[0] || '';
    const base = heroBase(r);
    let score = 0;

    // Strongly prefer dishes not already in this week
    if (inWeekSlugs.has(r.slug)) score -= 50;

    // Strongly prefer dedicated Work Meals for office-prep dinners & office lunches
    if (needsOfficeFriendly && e.isWorkMeal) score += 16;

    // Weight fit: heavier for lunch, lighter for dinner
    if (slotType === 'lunch') {
      if (e.weight === 'heavy') score += 14;
      else if (e.weight === 'medium') score += 6;
      else score -= 6;
    } else if (slotType === 'dinner') {
      if (e.weight === 'light') score += 14;
      else if (e.weight === 'medium') score += 6;
      else score -= 8;
    }

    // Same-day complementarity (avoid repeating cuisine or base on the same day)
    if (col && sameDayCuisines.has(col)) score -= 18;
    if (base && sameDayBases.has(base)) score -= 16;

    // Week-wide cuisine & base variety (reward underrepresented styles)
    const colCount = col ? weekCuisineCounts.get(col) || 0 : 0;
    const baseCount = base ? weekBaseCounts.get(base) || 0 : 0;
    score -= colCount * 4;
    score -= baseCount * 5;
    if (colCount === 0) score += 8;

    // Small random tiebreaker so repeated clicks explore fresh complementary picks
    score += Math.random() * 4;
    return { r, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const topK = scored.slice(0, Math.min(5, scored.length));
  return topK[Math.floor(Math.random() * topK.length)].r;
}

export function buildWeeklyGroceries(
  plan: WeekPlan,
  bySlug: Record<string, Recipe>,
  pantry: PantryItem[],
  manualItems: GroceryItem[],
  checkedIds: Set<string>,
  channelOverrides: Record<string, StoreChannel>
): GroceryItem[] {
  const pantryStocked = pantry
    .filter(p => p.inStock)
    .map(p => p.name.toLowerCase());

  const map = new Map<string, GroceryItem>();

  plan.days.forEach(d => {
    (['lunch', 'dinner'] as const).forEach(slotKey => {
      const slot = d.slots[slotKey];
      if (!slot.recipeSlug || slot.isWorkMealLeftover || slot.status === 'passed' || slot.status === 'eat-out' || slot.status === 'away') {
        return;
      }
      const r = bySlug[slot.recipeSlug];
      if (!r) return;

      // Add recipe's Clean Fat
      const enriched = enrichRecipe(r);
      if (enriched.cleanFat !== 'None') {
        const fatKey = enriched.cleanFat.toLowerCase();
        const inPantry = pantryStocked.some(p => p.includes(fatKey) || fatKey.includes(p));
        const id = `auto-${fatKey}`;
        if (!map.has(id)) {
          map.set(id, {
            id,
            name: enriched.cleanFat,
            count: 1,
            recipes: [r.title],
            channel: channelOverrides[id] || routeIngredientChannel(enriched.cleanFat),
            checked: checkedIds.has(id),
            inPantry,
          });
        }
      }

      r.lines.forEach(l => {
        if (l.h) return;
        // Clean ingredient core name for deduplication
        const cleaned = l.t
          .replace(/[^\u0000-\u024F\u2010-\u2027\u00BC-\u00BE\u2150-\u215E]+/g, ' ') // drop non-Latin script (e.g. Hindi glosses)
          .replace(/\([^)]*\)?/g, ' ') // parentheticals, including unclosed ones
          .replace(/^\s*(?:juice of|zest of)\s+/i, 'lemon-juice-marker ')
          .replace(/^(\d+\s+\d+\/\d+|\d+\/\d+|[\u00BC-\u00BE\u2150-\u215E]|\d+(?:\.\d+)?\s*[\u00BC-\u00BE\u2150-\u215E]?)(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:(?:tbsp|tsp|cups?|kg|ml|oz|cloves?|slices?|pieces?|pinch(?:es)?|handfuls?|sprigs?|cans?|bags?|stalks?|bunch(?:es)?|inch(?:es)?|gms?|grams?|g|l)\b\s*)?(?:(?:of)\b\s*)?(?:(?:medium|large|small|fresh|ripe)\b\s*)?/i, '')
          .replace(/^(?:a few|a couple of|a little|an|a|one|some|few|big|large|small|generous)\s+(?:(?:big|large|small|generous)\s+)?(?:handfuls?|pinch(?:es)?|piece|pieces|sprinkles?|dash(?:es)?|splash|knob|bunch|sprigs?)?\s*(?:of\s+)?/i, '')
          .split(/,| and | or | \+ | — |:| & /)[0]
          .replace(/^(?:about|approx\.?|more|extra|slit|squeeze of|a squeeze of|each of|each)\s+/i, '')
          .replace(/^[×x]\s*\d+\s*(?:g|ml)\s*(?:cans?\s+)?/i, '')
          .replace(/^(\d+\/\d+|\d+)\s*(?:cups?|tbsp|tsp)\s+/i, '')
          .replace(/\s+/g, ' ')
          .trim();
        if (!cleaned || cleaned.length < 2) return;
        if (/^lemon-juice-marker/.test(cleaned)) {
          // "Juice of 1/2 lemon" / "Juice of 1–2 lemons" -> Lemons
          addItem('Lemons', 'lemons', l.t);
          return;
        }
        const norm = cleaned.toLowerCase();
        if (/^(?:hot |cold |warm |boiling )?water\b|^ice\b|^salt\b|^optional\b|to taste|as required|see the .* page/.test(norm)) return;
        if (/\bwater$/.test(norm) && norm.split(' ').length <= 4) return;
        const display = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
        // Merge simple plurals ("green chillies" + "green chilli", "lemons" + "lemon")
        const key = norm.replace(/(?:ies|es|s)$/, m => (m === 'ies' ? 'i' : ''));
        addItem(display, key, l.t);
      });

      function addItem(display: string, key: string, sourceLine: string) {
        const norm = display.toLowerCase();
        const id = `auto-${key.replace(/[^a-z0-9]+/g, '-')}`;
        const inPantry = pantryStocked.some(p => norm.includes(p) || p.includes(norm));
        const existing = map.get(id);
        if (existing) {
          existing.count += 1;
          if (!existing.recipes.includes(r!.title)) existing.recipes.push(r!.title);
        } else {
          map.set(id, {
            id,
            name: display,
            count: 1,
            recipes: [r!.title],
            channel: channelOverrides[id] || routeIngredientChannel(sourceLine),
            checked: checkedIds.has(id),
            inPantry,
          });
        }
      }
    });
  });

  const combined = [...map.values(), ...manualItems.map(m => ({ ...m, checked: checkedIds.has(m.id) }))];
  return combined.sort((a, b) => Number(a.checked) - Number(b.checked) || a.name.localeCompare(b.name));
}

export function estimateWeekCost(plan: WeekPlan, bySlug: Record<string, Recipe>, people: number): { total: number; avgPerServ: number; plannedMeals: number } {
  let total = 0;
  let plannedMeals = 0;
  plan.days.forEach(d => {
    (['lunch', 'dinner'] as const).forEach(sk => {
      const slot = d.slots[sk];
      if (!slot.recipeSlug || slot.status === 'eat-out' || slot.status === 'away') return;
      const r = bySlug[slot.recipeSlug];
      if (!r) return;
      plannedMeals += 1;
      total += enrichRecipe(r).costPerServing * people;
    });
  });
  return {
    total: Math.round(total * 100) / 100,
    avgPerServ: plannedMeals ? Math.round((total / (plannedMeals * people)) * 100) / 100 : 0,
    plannedMeals,
  };
}
