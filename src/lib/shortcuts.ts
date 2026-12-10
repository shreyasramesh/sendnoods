import type { Recipe } from '../types/recipe';
import { canonicalName } from './ingredients';

export type PreferenceScope = 'one-time' | 'recipe-always' | 'all-always';

export type ShortcutCategory =
  | 'noodles-pasta'
  | 'frozen-veg'
  | 'wrappers-dough'
  | 'flatbread-batter'
  | 'spice-mix'
  | 'sauces-pastes'
  | 'canned-beans'
  | 'custom';

/**
 * A single user preference choice for a shortcut slot.
 * - mode: 'shortcut' (use store-bought / frozen / ready-made) or 'scratch' (make fresh / by hand)
 * - choice: specific product/type label, e.g. "Ching's Hakka Noodles", "Frozen mixed veggies", "MTR Sambar Powder"
 * - targetLabel: optional human label for custom rules (e.g. "Homemade spice blend")
 */
export interface ShortcutPreference {
  mode: 'shortcut' | 'scratch';
  choice: string;
  targetLabel?: string;
  category?: ShortcutCategory;
}

/**
 * Global kitchen assumptions (defaults used whenever the user hasn't set an explicit override).
 * Per user preference: store-bought noodles/pasta/wrappers and frozen veggies are assumed ON by default!
 */
export interface GlobalShortcutDefaults {
  assumeStoreBoughtNoodlesPasta: boolean;
  assumeFrozenVeggies: boolean;
  assumeReadyMadeWrappers: boolean;
  assumeCannedBeans: boolean;
  assumeStoreBoughtSpiceMix: boolean;
  assumeJarredSauces: boolean;
}

export const DEFAULT_GLOBAL_SHORTCUTS: GlobalShortcutDefaults = {
  assumeStoreBoughtNoodlesPasta: true,
  assumeFrozenVeggies: true,
  assumeReadyMadeWrappers: true,
  assumeCannedBeans: true,
  assumeStoreBoughtSpiceMix: false,
  assumeJarredSauces: false,
};

export interface ShortcutStore {
  defaults: GlobalShortcutDefaults;
  /** Permanent global overrides ("Always for all recipes"), keyed by slotId */
  globalPrefs: Record<string, ShortcutPreference>;
  /** Permanent per-recipe overrides ("Always for this recipe"), keyed by recipeSlug -> slotId */
  recipeAlwaysPrefs: Record<string, Record<string, ShortcutPreference>>;
  /** One-time per-recipe overrides ("One time — this cook"), keyed by recipeSlug -> slotId */
  recipeOneTimePrefs: Record<string, Record<string, ShortcutPreference>>;
}

export const DEFAULT_SHORTCUT_STORE: ShortcutStore = {
  defaults: DEFAULT_GLOBAL_SHORTCUTS,
  globalPrefs: {},
  recipeAlwaysPrefs: {},
  recipeOneTimePrefs: {},
};

export interface ShortcutPreset {
  label: string;
  note: string;
  badge?: string;
}

/**
 * A detected shortcut opportunity inside a recipe.
 * `id` is stable across recipes (e.g. "noodles:hakka", "frozen:peas", "spice:sambar") so
 * an "Always for all recipes" preference automatically applies everywhere!
 */
export interface ShortcutOpportunity {
  id: string;
  category: ShortcutCategory;
  /** Short pill label, e.g. "Noodles", "Frozen veggies", "Sambar masala" */
  title: string;
  /** What the recipe originally asks for, e.g. "Fresh peas & corn" or "Roast & grind kadai masala" */
  scratchLabel: string;
  /** Default store-bought/frozen option when shortcut mode is ON */
  defaultShortcutChoice: string;
  /** Curated quick-pick store-bought / frozen options (user can also type any custom brand/type) */
  presets: ShortcutPreset[];
  /** Whether the global defaults assume shortcut mode ON for this slot */
  assumedByDefault: (defaults: GlobalShortcutDefaults) => boolean;
  /** Estimated minutes saved when using the shortcut */
  minutesSaved: number;
  /** Short cooking tip shown in Directions when shortcut is active */
  directionTip: (choice: string) => string;
  /** Matching regex for flowchart cell labels to adapt/simplify */
  cellLabelMatch?: RegExp;
  /** Replacement short label on the flowchart cell when shortcut is active */
  cellShortcutLabel?: (choice: string) => string;
  /** Matching regex for ingredient lines / canonical names affected by this shortcut */
  ingredientMatch: RegExp;
  /** Grocery item label when shortcut is active */
  groceryReplacement: (choice: string) => string;
  /** Whether this slot represents a frozen-aisle choice */
  isFrozen?: boolean;
}

export interface ResolvedShortcut {
  opportunity: ShortcutOpportunity;
  mode: 'shortcut' | 'scratch';
  choice: string;
  /** Where the active setting came from */
  source: 'default' | PreferenceScope;
  /** Whether it's a user-created custom rule */
  isCustom?: boolean;
}

/* ===================== Built-in Shortcut Opportunity Detectors ===================== */

interface SlotBlueprint {
  id: string;
  category: ShortcutCategory;
  title: string;
  scratchLabel: string;
  recipeMatch: RegExp;
  /** Optional cell-level requirement (e.g., only offer wrapper shortcut when recipe makes wrappers/dough) */
  cellRequiredMatch?: RegExp;
  defaultShortcutChoice: string;
  presets: ShortcutPreset[];
  assumedByDefault: (d: GlobalShortcutDefaults) => boolean;
  minutesSaved: number;
  directionTip: (choice: string) => string;
  cellLabelMatch?: RegExp;
  cellShortcutLabel?: (choice: string) => string;
  ingredientMatch: RegExp;
  groceryReplacement: (choice: string) => string;
  isFrozen?: boolean;
}

const SLOT_BLUEPRINTS: SlotBlueprint[] = [
  // ---- 1. Noodles & Pasta (Ready-made / Store-bought assumed by default) ----
  {
    id: 'noodles:asian',
    category: 'noodles-pasta',
    title: 'Noodles',
    scratchLabel: 'Hand-pulled / recipe noodles',
    recipeMatch: /\b(hakka|chow mein|noodles?|ramen|soba|udon|pad woon sen|glass noodles?|vermicelli|rice noodles?)\b/i,
    defaultShortcutChoice: 'Store-bought Hakka / stir-fry noodles',
    presets: [
      { label: "Ching's Hakka Noodles", note: 'Classic Indo-Chinese stir-fry — boil 3 min, rinse cold.', badge: 'Popular' },
      { label: 'Frozen Sanuki Udon', note: 'Chewy, bounces right out of boiling water in 1 min.', badge: 'Frozen' },
      { label: 'Dried Rice / Glass Noodles', note: 'Soak in hot water 6–8 min — zero boiling needed.' },
      { label: 'Instant Ramen Noodles (no packet)', note: 'Quick 2-min pantry fallback for any noodle bowl.' },
    ],
    assumedByDefault: d => d.assumeStoreBoughtNoodlesPasta,
    minutesSaved: 10,
    directionTip: choice => `Using ${choice} — cook per package directions (usually 2–4 min), drain, and toss right into the sauce.`,
    cellLabelMatch: /\b(boil noodles|soak|cook noodles|make noodles)\b/i,
    cellShortcutLabel: () => 'boil store noodles',
    ingredientMatch: /\b(noodles?|ramen|soba|udon|vermicelli|hakka|chow mein)\b/i,
    groceryReplacement: choice => choice,
  },
  {
    id: 'pasta:dried',
    category: 'noodles-pasta',
    title: 'Pasta',
    scratchLabel: 'Fresh / homemade pasta',
    recipeMatch: /\b(pasta|spaghetti|penne|fusilli|rigatoni|macaroni|fettuccine|linguine|lasagna|tortellini|ravioli)\b/i,
    defaultShortcutChoice: 'Store-bought bronze-die dried pasta',
    presets: [
      { label: "Trader Joe's / De Cecco Rigatoni or Penne", note: 'Holds thick sauces well; cook al dente in salted water.', badge: 'Popular' },
      { label: 'Refrigerated Fresh Pasta / Tortellini', note: 'Ready in 2–3 minutes straight from the fridge.', badge: 'Fastest' },
      { label: 'High-Protein Chickpea / Lentil Pasta', note: 'Banza or Barilla Protein+ for extra weeknight protein.' },
      { label: 'Whole Wheat / Gluten-Free Pasta', note: 'Direct 1:1 swap; reserve a splash of pasta water.' },
    ],
    assumedByDefault: d => d.assumeStoreBoughtNoodlesPasta,
    minutesSaved: 5,
    directionTip: choice => `Using ${choice} — boil in salted water until al dente and save ½ cup pasta water for the sauce.`,
    ingredientMatch: /\b(pasta|spaghetti|penne|fusilli|rigatoni|macaroni|fettuccine|linguine|lasagna|tortellini|ravioli)\b/i,
    groceryReplacement: choice => choice,
  },
  {
    id: 'pasta:gnocchi',
    category: 'noodles-pasta',
    title: 'Gnocchi',
    scratchLabel: 'Hand-rolled potato gnocchi',
    recipeMatch: /\bgnocchi\b/i,
    defaultShortcutChoice: "Store-bought / Frozen TJ's Gnocchi",
    presets: [
      { label: "Trader Joe's Frozen Cauliflower Gnocchi", note: 'Pan-sear straight from frozen in olive oil until crispy.', badge: 'Frozen' },
      { label: 'Shelf-Stable Potato Gnocchi (De Cecco / Rana)', note: 'Boils in 2 min or pan-fries crisp without boiling.' },
      { label: "Trader Joe's Frozen Gorgonzola / Sweet Potato Gnocchi", note: 'One-pan freezer shortcut.' },
    ],
    assumedByDefault: d => d.assumeStoreBoughtNoodlesPasta,
    minutesSaved: 25,
    directionTip: choice => `Using ${choice} — skip rolling dough; pan-sear directly in a hot skillet until golden.`,
    ingredientMatch: /\bgnocchi\b/i,
    groceryReplacement: choice => choice,
    isFrozen: true,
  },

  // ---- 2. Wrappers, Dumplings & Doughs (Ready-made assumed by default) ----
  {
    id: 'wrappers:dumpling',
    category: 'wrappers-dough',
    title: 'Wrappers & Dough',
    scratchLabel: 'Knead & roll wrappers by hand',
    recipeMatch: /\b(gyoza|dumplings?|momo|wonton|samosa)\b/i,
    cellRequiredMatch: /\b(knead|wrapper|dough|roll|samosa)\b/i,
    defaultShortcutChoice: 'Store-bought wrappers (or frozen dumplings)',
    presets: [
      { label: 'Store-Bought Gyoza / Wonton Wrappers', note: 'Skip kneading & rolling — fill, wet edges, and fold.', badge: 'Popular' },
      { label: "Trader Joe's Frozen Vegetable Gyoza", note: 'Skip stuffing too — drop straight into simmering broth.', badge: 'Frozen' },
      { label: 'Store-Bought Samosa Patti / Spring Roll Sheets', note: 'Crisps evenly in air fryer or skillet.' },
    ],
    assumedByDefault: d => d.assumeReadyMadeWrappers,
    minutesSaved: 25,
    directionTip: choice => `Using ${choice} — skip making dough from scratch and jump straight to filling or simmering.`,
    cellLabelMatch: /\b(knead|roll wrappers|make dough|rest dough)\b/i,
    cellShortcutLabel: () => 'use ready wrappers',
    ingredientMatch: /\b(wonton|wrapper|samosa patti|gyoza|maida|all-purpose flour)\b/i,
    groceryReplacement: choice => choice,
    isFrozen: true,
  },
  {
    id: 'batter:dosa-idli',
    category: 'flatbread-batter',
    title: 'Dosa / Idli Batter',
    scratchLabel: 'Soak dal & rice, grind & ferment overnight',
    recipeMatch: /\b(dosa|idli)\b/i,
    cellRequiredMatch: /\b(soak|grind|batter|ferment)\b/i,
    defaultShortcutChoice: 'Store-bought refrigerated Dosa / Idli batter',
    presets: [
      { label: 'Fresh Refrigerated Dosa/Idli Batter (Jai Ho / iD)', note: 'Already fermented — scoop straight onto hot tawa.', badge: 'Saves 12h' },
      { label: 'MTR Instant Dosa / Idli Mix', note: 'Whisk with water & yogurt, ready in 10 minutes.' },
    ],
    assumedByDefault: d => d.assumeReadyMadeWrappers,
    minutesSaved: 30,
    directionTip: choice => `Using ${choice} — skip soaking, grinding, and overnight fermentation; temper & cook right away.`,
    cellLabelMatch: /\b(soak|grind|wash & soak|batter)\b/i,
    cellShortcutLabel: () => 'use ready batter',
    ingredientMatch: /\b(urad dal|idli rice|dosa rice|fenugreek seeds|batter)\b/i,
    groceryReplacement: choice => choice,
  },
  {
    id: 'bread:flatbread',
    category: 'flatbread-batter',
    title: 'Flatbread / Dough',
    scratchLabel: 'Knead & roll dough from scratch',
    recipeMatch: /\b(naan|paratha|phulka|roti|chapati|tortilla|wrap)\b/i,
    cellRequiredMatch: /\b(knead|dough)\b/i,
    defaultShortcutChoice: 'Frozen Paratha / Garlic Naan (store-bought)',
    presets: [
      { label: "Trader Joe's Frozen Garlic Naan", note: 'Toast 2 min on skillet or toaster oven — flaky and blistered.', badge: 'Frozen' },
      { label: 'Deep / Haldiram Frozen Paratha', note: 'Cook straight from frozen on a hot tawa for 2–3 min.', badge: 'Frozen' },
      { label: 'Store-Bought Whole Wheat Roti / Tortillas', note: 'Warm directly over flame or skillet for 30 sec.' },
    ],
    assumedByDefault: () => false, // keep flatbread recipes scratch by default unless toggled (since Aloo Paratha IS the dish!)
    minutesSaved: 20,
    directionTip: choice => `Using ${choice} — skip kneading & resting dough; heat straight from frozen on a hot skillet.`,
    cellLabelMatch: /\b(knead|rest dough)\b/i,
    cellShortcutLabel: () => 'use ready flatbread',
    ingredientMatch: /\b(whole wheat flour|atta|maida|all-purpose flour|naan|paratha)\b/i,
    groceryReplacement: choice => choice,
    isFrozen: true,
  },

  // ---- 3. Frozen Vegetables & Veggie Mixes (ASSUMED ON BY DEFAULT!) ----
  {
    id: 'frozen:mixed-veg',
    category: 'frozen-veg',
    title: 'Frozen Veg Mix',
    scratchLabel: 'Wash & chop multiple fresh veggies',
    recipeMatch:
      /(?:mixed veg|fried rice|biryani|pulao|khichdi|upma|soup|hakka|noodles|chow mein|manchurian|cutlet|kebab|sambar|pav bhaji)/i,
    defaultShortcutChoice: 'Frozen mixed vegetables (peas, carrots, corn, beans)',
    presets: [
      { label: "Trader Joe's Frozen Mixed Vegetables", note: 'Pre-diced carrots, peas, corn & green beans — toss straight from freezer.', badge: 'Frozen' },
      { label: 'Frozen Stir-Fry / Asian Veggie Blend', note: 'Broccoli, snap peas, carrots & water chestnuts — ideal for noodles & rice.', badge: 'Frozen' },
      { label: 'Frozen Organic Peas & Carrots Mix', note: 'Sweet, zero chopping — great for pulao, khichdi & soups.', badge: 'Frozen' },
    ],
    assumedByDefault: d => d.assumeFrozenVeggies,
    minutesSaved: 10,
    directionTip: choice => `Using ${choice} — add straight from the freezer (no thawing or chopping needed); cook 2–3 min until tender.`,
    ingredientMatch: /\b(mixed veg|peas|matar|carrots?|green beans|corn|sweetcorn|bell pepper|capsicum)\b/i,
    groceryReplacement: choice => choice,
    isFrozen: true,
  },
  {
    id: 'frozen:peas-corn',
    category: 'frozen-veg',
    title: 'Frozen Peas / Corn',
    scratchLabel: 'Fresh shelled peas or corn',
    recipeMatch: /\b(peas|matar|corn|sweetcorn|edamame)\b/i,
    defaultShortcutChoice: 'Frozen green peas / sweet corn',
    presets: [
      { label: "Trader Joe's Frozen Organic Peas", note: 'Sweeter than fresh off-season peas — drop straight into curry or rice.', badge: 'Frozen' },
      { label: "Trader Joe's Frozen Roasted Corn", note: 'Already fire-charred for tacos, bowls, salads & soups.', badge: 'Frozen' },
      { label: 'Frozen Shelled Edamame', note: 'High-protein swap — thaws in 2 min in hot water.', badge: 'Frozen' },
    ],
    assumedByDefault: d => d.assumeFrozenVeggies,
    minutesSaved: 5,
    directionTip: choice => `Using ${choice} — rinse briefly under warm water or drop directly into the pan for the last 3–4 minutes.`,
    ingredientMatch: /\b(peas|matar|corn|sweetcorn|edamame)\b/i,
    groceryReplacement: choice => choice,
    isFrozen: true,
  },
  {
    id: 'frozen:greens',
    category: 'frozen-veg',
    title: 'Frozen Spinach / Greens',
    scratchLabel: 'Wash, stem & chop fresh greens',
    recipeMatch: /\b(spinach|palak|kale|fresh\s+methi|methi\s+leaves|fenugreek\s+leaves)\b/i,
    defaultShortcutChoice: 'Frozen chopped spinach / greens',
    presets: [
      { label: 'Frozen Organic Chopped Spinach', note: 'Already blanched & chopped — microwave 2 min and squeeze dry.', badge: 'Frozen' },
      { label: 'Deep Frozen Methi (Fenugreek) Leaves', note: 'Zero stem-picking — adds instant authentic aroma.', badge: 'Frozen' },
      { label: 'Frozen Chopped Kale', note: 'Drops straight into soups, dals, and pastas.', badge: 'Frozen' },
    ],
    assumedByDefault: d => d.assumeFrozenVeggies,
    minutesSaved: 8,
    directionTip: choice => `Using ${choice} — skip washing and blanching; thaw 2 min and stir right into the pot.`,
    ingredientMatch: /\b(spinach|palak|kale|fresh\s+methi|methi\s+leaves|fenugreek\s+leaves)\b/i,
    groceryReplacement: choice => choice,
    isFrozen: true,
  },
  {
    id: 'frozen:crucifers-okra',
    category: 'frozen-veg',
    title: 'Frozen Florets / Okra',
    scratchLabel: 'Wash, dry & cut fresh florets or okra',
    recipeMatch: /\b(cauliflower|gobi|broccoli|okra|bhindi)\b/i,
    defaultShortcutChoice: 'Frozen pre-cut florets / frozen cut okra',
    presets: [
      { label: 'Frozen Cauliflower / Broccoli Florets', note: 'Roast at 425°F or sauté straight from frozen — no chopping.', badge: 'Frozen' },
      { label: 'Deep Frozen Cut Bhindi (Okra)', note: 'Pre-washed, bone-dry & cut — never turns slimy in bhindi masala.', badge: 'Frozen' },
      { label: 'Frozen Riced Cauliflower', note: 'Great low-carb base for fried rice and bowls.', badge: 'Frozen' },
    ],
    assumedByDefault: d => d.assumeFrozenVeggies,
    minutesSaved: 10,
    directionTip: choice => `Using ${choice} — skip washing, drying, and chopping; cook on medium-high heat so surface moisture evaporates cleanly.`,
    ingredientMatch: /\b(cauliflower|gobi|broccoli|okra|bhindi)\b/i,
    groceryReplacement: choice => choice,
    isFrozen: true,
  },

  // ---- 4. Store-Bought Spice Mixtures & Masalas ----
  {
    id: 'spice:kadai-sabzi-masala',
    category: 'spice-mix',
    title: 'Spice Blend',
    scratchLabel: 'Dry-roast & grind whole spices',
    recipeMatch: /\b(kadai|baingan|ghee roast|chole|rajma|matar paneer|biryani|pav bhaji|paneer.*masala|misal)\b/i,
    defaultShortcutChoice: 'Store-bought spice blend (Everest / MDH)',
    presets: [
      { label: 'Everest / MDH Kadai or Kitchen King Masala', note: '1½–2 tsp replaces roasting & grinding whole coriander, fennel & chillies.', badge: 'Popular' },
      { label: 'MDH Chana / Rajma Masala', note: 'Ready-balanced tang & warmth for chole and rajma.' },
      { label: 'Everest Pav Bhaji / Biryani / Goda Masala', note: 'Authentic regional blend straight from the jar.' },
    ],
    assumedByDefault: d => d.assumeStoreBoughtSpiceMix,
    minutesSaved: 12,
    directionTip: choice => `Using ${choice} — skip dry-roasting & grinding whole spices; bloom 1½–2 tsp directly in the onion-tomato base.`,
    cellLabelMatch: /\b(roast & grind|toast spices|roast spices|blend masala|make paste)\b/i,
    cellShortcutLabel: () => 'add store masala',
    ingredientMatch: /\b(masala|coriander seeds|fennel seeds|dry red chill|kashmiri red chill|whole spice|goda|garam masala)\b/i,
    groceryReplacement: choice => choice,
  },
  {
    id: 'spice:sambar-rasam',
    category: 'spice-mix',
    title: 'Sambar / Rasam Powder',
    scratchLabel: 'Roast & grind sambar/rasam masala',
    recipeMatch: /\b(sambar|rasam|gojju)\b/i,
    defaultShortcutChoice: 'Store-bought MTR Sambar / Rasam Powder',
    presets: [
      { label: 'MTR Sambar Powder', note: 'Classic Udupi-style blend — whisk 2 tbsp directly into simmering dal.', badge: 'Popular' },
      { label: 'MTR / 777 Rasam Powder', note: 'Peppery, aromatic South Indian rasam in 10 minutes flat.' },
      { label: 'Eastern / Aachi Sambar Masala', note: 'Rich roasted coconut-spice notes.' },
    ],
    assumedByDefault: d => d.assumeStoreBoughtSpiceMix,
    minutesSaved: 15,
    directionTip: choice => `Using ${choice} — skip roasting & grinding masala; stir 1½–2 tbsp straight into the tamarind-dal simmer.`,
    cellLabelMatch: /\b(sambar paste|roast & grind|grind powder)\b/i,
    cellShortcutLabel: () => 'stir store powder',
    ingredientMatch: /\b(sambar|rasam|coriander seeds|chana dal|fenugreek|byadgi)\b/i,
    groceryReplacement: choice => choice,
  },

  // ---- 5. Jarred Sauces, Chutneys & Aromatics Pastes ----
  {
    id: 'sauce:pesto-marinara',
    category: 'sauces-pastes',
    title: 'Pasta Sauce',
    scratchLabel: 'Blend fresh pesto or roast tomato sauce',
    recipeMatch: /\b(pesto|roasted tomato pasta|marinara|hidden veggie.*pasta|arrabbiata)\b/i,
    defaultShortcutChoice: "Jarred sauce (Rao's Marinara / TJ's Pesto)",
    presets: [
      { label: "Trader Joe's Vegan Kale or Basil Pesto", note: 'Toss with hot pasta + splash of pasta water — zero blending.', badge: 'Popular' },
      { label: "Rao's Homemade Marinara Sauce", note: 'Slow-simmered flavor straight from the jar in 5 minutes.' },
      { label: 'Kirkland / Rana Refrigerated Basil Pesto', note: 'Bright fresh basil taste, keeps for weeks in the fridge.' },
    ],
    assumedByDefault: d => d.assumeJarredSauces,
    minutesSaved: 15,
    directionTip: choice => `Using ${choice} — skip roasting or blending the sauce from scratch; warm in the pan with a splash of pasta water.`,
    cellLabelMatch: /\b(blend nuts|make pesto|char & roast|blend)\b/i,
    cellShortcutLabel: () => 'warm jarred sauce',
    ingredientMatch: /\b(pesto|pine nut|basil|marinara|passata|roma tomato|cherry tomato)\b/i,
    groceryReplacement: choice => choice,
  },
  {
    id: 'sauce:chutney',
    category: 'sauces-pastes',
    title: 'Chutney / Dip',
    scratchLabel: 'Blend fresh chutney from scratch',
    recipeMatch: /\b(chutney|momo|chaat|samosa|pakora|vada|dhokla|dosa|idli)\b/i,
    cellRequiredMatch: /\b(chutney)\b/i,
    defaultShortcutChoice: 'Jarred Mint / Tamarind / Momo Chutney',
    presets: [
      { label: 'Deep / Swad Mint-Cilantro Chutney (Frozen/Jar)', note: 'Zero blender cleanup — thaw & serve alongside.', badge: 'Frozen' },
      { label: 'Swad / Maggi Sweet Tamarind Chutney', note: 'Ready-to-drizzle chaat finish.' },
      { label: 'Ching’s Schezwan / Store Momo Chutney', note: 'Fiery dipping sauce straight from the jar.' },
    ],
    assumedByDefault: d => d.assumeJarredSauces,
    minutesSaved: 10,
    directionTip: choice => `Using ${choice} — skip grinding chutney; serve straight from the jar/thawed pack.`,
    cellLabelMatch: /\b(chutney)\b/i,
    cellShortcutLabel: () => 'serve jarred chutney',
    ingredientMatch: /\b(chutney|tamarind|mint)\b/i,
    groceryReplacement: choice => choice,
  },
  {
    id: 'paste:ginger-garlic',
    category: 'sauces-pastes',
    title: 'Ginger & Garlic',
    scratchLabel: 'Peel & mince fresh ginger + garlic',
    recipeMatch: /(?=.*\bginger\b)(?=.*\bgarlic\b)/is,
    defaultShortcutChoice: 'Jarred ginger-garlic paste / Frozen Dorot cubes',
    presets: [
      { label: 'Swad / Deep Ginger-Garlic Paste', note: '1 tbsp replaces 4 cloves garlic + 1-inch ginger — zero peeling.', badge: 'Popular' },
      { label: "Dorot / TJ's Frozen Crushed Garlic & Ginger Cubes", note: 'Pop straight from freezer tray into hot oil/ghee.', badge: 'Frozen' },
    ],
    assumedByDefault: d => d.assumeJarredSauces,
    minutesSaved: 6,
    directionTip: choice => `Using ${choice} — skip peeling and mincing; sauté 1 tbsp paste (or 2 frozen cubes) for 45 seconds.`,
    ingredientMatch: /\b(ginger|garlic)\b/i,
    groceryReplacement: choice => choice,
    isFrozen: true,
  },

  // ---- 6. Canned / Pre-Cooked Beans & Chickpeas (Assumed ON by default!) ----
  {
    id: 'beans:canned',
    category: 'canned-beans',
    title: 'Pre-Cooked Beans',
    scratchLabel: 'Soak dried beans overnight & pressure cook',
    recipeMatch: /\b(chickpeas?|chole|kabuli\s+chana|rajma|kidney\s+beans?|black\s+beans?|white\s+beans?|cannellini|pinto\s+beans?)\b/i,
    defaultShortcutChoice: 'Canned / pre-cooked beans (drain & rinse)',
    presets: [
      { label: "Trader Joe's Canned Chickpeas / Beans", note: 'Skip 8-hour soak & pressure cooking — drain, rinse, and simmer 10 min.', badge: 'Fastest' },
      { label: 'Goya / S&W Canned Kidney Beans (Rajma)', note: 'Creamy texture in 15 min — mash a spoonful to thicken gravy.' },
      { label: 'Frozen Pre-Cooked / Steamed Legumes', note: 'No sodium, thaws right in the masala.' },
    ],
    assumedByDefault: d => d.assumeCannedBeans,
    minutesSaved: 35,
    directionTip: choice => `Using ${choice} — skip overnight soaking & pressure cooking; drain, rinse, and simmer 10–12 min in the masala.`,
    cellLabelMatch: /\b(soak & boil|wash & soak|pressure cook)\b/i,
    cellShortcutLabel: () => 'rinse canned beans',
    ingredientMatch: /\b(chickpeas?|chole|kabuli\s+chana|rajma|kidney\s+beans?|black\s+beans?|white\s+beans?|cannellini|pinto\s+beans?)\b/i,
    groceryReplacement: choice => choice,
  },
];

/** Detect all built-in shortcut opportunities relevant to a given recipe. */
export function detectRecipeShortcuts(recipe: Recipe): ShortcutOpportunity[] {
  // Match primarily against title, ingredients, and cell labels so passing mentions in narrative notes don't trigger false positives
  const matchBlob = [
    recipe.title,
    ...recipe.lines.map(l => l.t),
    ...recipe.cells.map(c => c.label),
  ].join(' ');
  const cellsBlob = recipe.cells.map(c => c.label).join(' ');

  const found: ShortcutOpportunity[] = [];
  const seenIds = new Set<string>();

  for (const bp of SLOT_BLUEPRINTS) {
    if (!bp.recipeMatch.test(matchBlob)) continue;
    if (bp.cellRequiredMatch && !bp.cellRequiredMatch.test(cellsBlob)) continue;
    // Avoid showing Frozen Veg Mix unless the recipe actually has at least one mixable veggie in its ingredients
    if (bp.id === 'frozen:mixed-veg' && !bp.ingredientMatch.test(recipe.lines.map(l => l.t).join(' '))) {
      continue;
    }
    // Avoid duplicating frozen:peas-corn when frozen:mixed-veg already covers the exact same recipe unless peas/corn is primary
    if (bp.id === 'frozen:peas-corn' && seenIds.has('frozen:mixed-veg') && !/\b(matar|palak|corn)\b/i.test(recipe.title)) {
      continue;
    }
    seenIds.add(bp.id);
    found.push({
      id: bp.id,
      category: bp.category,
      title: bp.title,
      scratchLabel: bp.scratchLabel,
      defaultShortcutChoice: bp.defaultShortcutChoice,
      presets: bp.presets,
      assumedByDefault: bp.assumedByDefault,
      minutesSaved: bp.minutesSaved,
      directionTip: bp.directionTip,
      cellLabelMatch: bp.cellLabelMatch,
      cellShortcutLabel: bp.cellShortcutLabel,
      ingredientMatch: bp.ingredientMatch,
      groceryReplacement: bp.groceryReplacement,
      isFrozen: bp.isFrozen,
    });
  }

  return found;
}

/** Build a synthetic ShortcutOpportunity for any user-created custom rule (`custom:...`). */
function buildCustomOpportunity(slotId: string, pref: ShortcutPreference): ShortcutOpportunity {
  const target = pref.targetLabel || slotId.replace(/^custom:/, '').replace(/-/g, ' ');
  const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const words = target
    .split(/[\s,/]+/)
    .map(w => w.trim())
    .filter(w => w.length >= 3);
  const re = words.length > 0 ? new RegExp(`\\b(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'i') : new RegExp(escaped || '^$', 'i');

  return {
    id: slotId,
    category: pref.category || 'custom',
    title: target.charAt(0).toUpperCase() + target.slice(1),
    scratchLabel: `Make ${target} as written`,
    defaultShortcutChoice: pref.choice,
    presets: [{ label: pref.choice, note: 'Your custom saved preference.' }],
    assumedByDefault: () => false,
    minutesSaved: 8,
    directionTip: choice => `Custom preference: Instead of ${target}, use ${choice}.`,
    cellLabelMatch: re,
    cellShortcutLabel: choice => `use ${choice.split(' ').slice(0, 3).join(' ')}`,
    ingredientMatch: re,
    groceryReplacement: choice => choice,
  };
}

/**
 * Resolve every shortcut opportunity (built-in + custom rules) for a recipe
 * using precedence: one-time > recipe-always > all-always > global defaults.
 */
export function resolveRecipeShortcuts(recipe: Recipe, store: ShortcutStore): ResolvedShortcut[] {
  const detected = detectRecipeShortcuts(recipe);
  const slug = recipe.slug;
  const oneTimeMap = store.recipeOneTimePrefs[slug] || {};
  const recipeAlwaysMap = store.recipeAlwaysPrefs[slug] || {};
  const globalMap = store.globalPrefs || {};

  const resolved: ResolvedShortcut[] = detected.map(opp => {
    const oneTime = oneTimeMap[opp.id];
    if (oneTime) {
      return { opportunity: opp, mode: oneTime.mode, choice: oneTime.choice, source: 'one-time' };
    }
    const recipeAlways = recipeAlwaysMap[opp.id];
    if (recipeAlways) {
      return { opportunity: opp, mode: recipeAlways.mode, choice: recipeAlways.choice, source: 'recipe-always' };
    }
    const globalPref = globalMap[opp.id];
    if (globalPref) {
      return { opportunity: opp, mode: globalPref.mode, choice: globalPref.choice, source: 'all-always' };
    }
    const assumed = opp.assumedByDefault(store.defaults);
    return {
      opportunity: opp,
      mode: assumed ? 'shortcut' : 'scratch',
      choice: opp.defaultShortcutChoice,
      source: 'default',
    };
  });

  // Also include any custom user rules matching this recipe (one-time, recipe-always, or matching global custom rules)
  const detectedIds = new Set(detected.map(d => d.id));
  const customKeys = new Set<string>([
    ...Object.keys(oneTimeMap).filter(k => k.startsWith('custom:') && !detectedIds.has(k)),
    ...Object.keys(recipeAlwaysMap).filter(k => k.startsWith('custom:') && !detectedIds.has(k)),
    ...Object.keys(globalMap).filter(k => k.startsWith('custom:') && !detectedIds.has(k)),
  ]);

  const recipeBlob = [recipe.title, ...recipe.lines.map(l => l.t), ...recipe.cells.map(c => c.label)].join(' ');

  for (const key of customKeys) {
    const pref = oneTimeMap[key] || recipeAlwaysMap[key] || globalMap[key];
    if (!pref) continue;
    const source: PreferenceScope = oneTimeMap[key]
      ? 'one-time'
      : recipeAlwaysMap[key]
        ? 'recipe-always'
        : 'all-always';
    const opp = buildCustomOpportunity(key, pref);
    // Global custom rules only show on recipes that actually mention the target ingredient/step
    if (source === 'all-always' && !opp.ingredientMatch.test(recipeBlob)) continue;
    resolved.push({
      opportunity: opp,
      mode: pref.mode,
      choice: pref.choice,
      source,
      isCustom: true,
    });
  }

  return resolved;
}

/** Find the first active shortcut affecting a given ingredient name/line (if any). */
export function matchIngredientShortcut(
  ingredientText: string,
  resolved: ResolvedShortcut[]
): ResolvedShortcut | null {
  for (const item of resolved) {
    if (item.mode !== 'shortcut') continue;
    if (item.opportunity.ingredientMatch.test(ingredientText)) return item;
  }
  return null;
}

/** Find the first active shortcut affecting a given flowchart cell label (if any). */
export function matchCellShortcut(
  cellLabel: string,
  resolved: ResolvedShortcut[]
): ResolvedShortcut | null {
  for (const item of resolved) {
    if (item.mode !== 'shortcut') continue;
    if (item.opportunity.cellLabelMatch && item.opportunity.cellLabelMatch.test(cellLabel)) return item;
  }
  return null;
}

/** Compute total estimated minutes saved on a recipe by active shortcuts. */
export function totalMinutesSaved(resolved: ResolvedShortcut[]): number {
  return resolved
    .filter(r => r.mode === 'shortcut')
    .reduce((sum, r) => sum + r.opportunity.minutesSaved, 0);
}

/**
 * Derive an ingredient-key -> replacement map from active shortcuts for a set of recipes
 * (used to reflect frozen veggies, store-bought noodles/pasta/masala, and custom rules in Groceries).
 */
export function shortcutGroceryMapForRecipes(
  recipes: Recipe[],
  store: ShortcutStore
): Record<string, { label: string; isFrozen: boolean; title: string }> {
  const map: Record<string, { label: string; isFrozen: boolean; title: string }> = {};
  for (const r of recipes) {
    const resolved = resolveRecipeShortcuts(r, store).filter(x => x.mode === 'shortcut');
    if (resolved.length === 0) continue;
    for (const line of r.lines) {
      if (line.h) continue;
      const hit = matchIngredientShortcut(line.t, resolved);
      if (!hit) continue;
      const key = canonicalName(line.t) || line.t.toLowerCase().trim();
      if (!key) continue;
      map[key] = {
        label: hit.opportunity.groceryReplacement(hit.choice),
        isFrozen: Boolean(hit.opportunity.isFrozen) || /\bfrozen\b/i.test(hit.choice),
        title: hit.opportunity.title,
      };
    }
  }
  return map;
}

/** List all built-in slot metadata (for displaying saved global rules cleanly in Plan settings). */
export function getSlotTitle(slotId: string, pref?: ShortcutPreference): string {
  const found = SLOT_BLUEPRINTS.find(b => b.id === slotId);
  if (found) return found.title;
  if (pref?.targetLabel) return pref.targetLabel;
  return slotId.replace(/^custom:/, '').replace(/[:-]/g, ' ');
}

export function slugifyCustomSlot(target: string): string {
  const clean = target
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `custom:${clean || Date.now()}`;
}
