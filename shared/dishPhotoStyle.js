/**
 * Send Noods house style for generated recipe artwork — the single source of truth used by both
 * scripts/generate-dish-photos.mjs (CLI) and api/dish-photo.ts (in-app).
 *
 * House style: Minimalist continuous single-line (one-line) pure black ink drawing (#000000)
 * accented with a loose, organic, off-register watercolor splash of AT MOST 2 soft pastel
 * colors on a full-bleed pure white (#FFFFFF) canvas — blends into Light mode via
 * mix-blend-multiply and preserves true hues in Dark mode via invert(1) hue-rotate(180deg).
 */

/** Pinned image model (Gemini "Nano Banana Pro") */
export const DISH_IMAGE_MODEL = 'gemini-3-pro-image';
/** Fallback image models if the primary model ID is unavailable */
export const DISH_IMAGE_FALLBACK_MODELS = ['gemini-3-pro-image-preview', 'gemini-2.5-flash-image'];
/** Model that checks each generated illustration */
export const DISH_CHECK_MODEL = 'gemini-flash-latest';

const clean = t =>
  String(t)
    .replace(/\([^)]*\)/g, '')
    .replace(/^[\d\s/½¼¾.–-]+(tbsp|tsp|cups?|g|kg|ml|l|oz|cloves?|medium|large|small|pinch|handful)?\b\s*/i, '')
    .split(',')[0]
    .trim();

/** Pick a dish-specific palette of AT MOST 2 soft pastel colors so dishes stand apart at a glance. */
function pickPastelPalette(title, cols, ingredients) {
  const t = `${title} ${cols} ${ingredients}`.toLowerCase();
  if (/palak|spinach|pesto|avocado|guacamole|green curry|matcha|mint|cucumber|kale|brussels|broccoli|rapini|edamame|moong|hara bhara|cilantro|coriander|zhoug|artichoke/.test(t)) {
    return '1) soft pastel sage-herb green wash over the greens/herbs, and 2) a small warm pastel cream-butter yellow dab';
  }
  if (/tomato|marinara|vodka|bolognese|mapo|butter masala|makhani|shakshuka|pav bhaji|misal|rasam|sambar|rajma|arrabbiata|pepperoni|chili|chilli|harissa|birria|ghee roast|kosha|pulusu|kara curry|tikka/.test(t)) {
    return '1) soft pastel terracotta tomato-coral wash loosely brushing across the main dish/sauce, and 2) a tiny soft pastel herb-sage green dab on the garnish';
  }
  if (/mango|turmeric|halwa|besan|kaddu|squash|pumpkin|lemon|nimbu|pineapple|kesari|saffron|golden|aperol|mimosa|narangi|shikanji|dosa|dal tadka|khichdi|poha|pongal|aloo|cheese|quesadilla|carbonara|cacio|gnocchi|mac|corn|pad thai|peanut|laddu|mysore pak/.test(t)) {
    return '1) warm pastel golden-apricot / butter-yellow wash loosely brushing across the focal dish, and 2) a tiny soft pastel sage-mint green dab on the garnish or side';
  }
  if (/berry|blackberry|fig|radicchio|beet|hibiscus|rose|jam|pb\+j|pb-j|witchy|black-berry|amalfi/.test(t)) {
    return '1) soft pastel blush-berry plum wash over the main element, and 2) a small soft pastel sage-leaf or warm cream dab';
  }
  if (/espresso|coffee|latte|cappuccino|cortado|macchiato|mocha|americano|carajillo|chocolate|brownie|fudge|chai|cider|bourbon|whiskey|old fashioned|mushroom|truffle|porcini|tamarind|baba ganoush|eggplant|baingan|sesame|black bean|soba|miso/.test(t)) {
    return '1) soft pastel warm caramel-taupe / roasted-latte wash loosely brushing across the dish/drink, and 2) a small soft pastel sage-herb or butter-cream dab';
  }
  if (/coconut|curd|yogurt|raita|idli|shrikhand|kheer|ricotta|feta|cauliflower|tofu|egg|bagel|cream|lychee|salmon|lox/.test(t)) {
    return '1) soft pastel blush-peach or warm butter-cream wash loosely brushing behind the dish, and 2) a small soft pastel herb-mint green dab';
  }
  return '1) soft pastel warm apricot-ochre wash loosely brushing across the main dish, and 2) a small soft pastel sage-green dab on the garnish';
}

/**
 * @param {{ title: string, collections?: string[], lines?: string[], steps?: string[] }} r
 * @param {string} [note] extra guidance, e.g. a mistake to avoid
 * @param {{ vegetarian?: boolean }} [opts] set vegetarian=false only for recipes that really contain meat/fish
 */
export function buildDishPhotoPrompt(r, note, opts = {}) {
  const cols = (r.collections || []).join(', ');
  const text = `${r.title || ''} ${cols}`.toLowerCase();
  const isDrink = /cocktail|drink|martini|margarita|spritz|nimbu|shikanji|lassi|cooler|jaljeera|mimosa|chai-tea-ni|carajillo|temperance|old fashioned|negroni|mojito|paloma|latte|coffee|espresso|cappuccino|cortado|macchiato|mocha|americano|cider|tea|lemonade|eggnog|egg cream/.test(text);
  const isDessert = /dessert|cake|cookie|brownie|halwa|laddu|jamun|kheer|shrikhand|pak|tart|pudding|mousse|pie|gelato|ice cream|muffin/.test(text);
  const ingredients = (r.lines || [])
    .map(clean)
    .filter(s => s && !/^(salt|water|oil|ghee|butter|sugar|ice)\b/i.test(s))
    .slice(0, 7)
    .join(', ');

  const palette = pickPastelPalette(r.title || '', cols, ingredients);

  const framing = isDrink
    ? 'Depict a single drink in its authentic glassware or mug (coupe, margarita, rocks, martini, highball, or ceramic cup) with a liquid surface wave and its signature garnish (citrus slice, chili, herb sprig, foam swirl, or stirrer) all flowing smoothly from the same unbroken line.'
    : isDessert
    ? 'Depict the plated dessert or sweet bowl with its unmistakable silhouette and signature garnish drawn cleanly in one graceful unbroken contour.'
    : 'Depict the dish served in its authentic traditional vessel (shallow ceramic bowl, deep noodle bowl with chopsticks, wide plate, folded crepe/taco/flatbread, skillet, or sandwich) showing unmistakable simplified silhouettes of its key recognizable elements, plus a delicate single-line curl of steam if served hot.';

  return [
    `Minimalist ONE-LINE CONTINUOUS DRAWING with a loose 2-color pastel watercolor splash of "${r.title}"${cols ? ` (${cols})` : ''}.`,
    ingredients ? `Key recognizable dish cues: ${ingredients}.` : '',
    framing,
    `USE ONLY THESE 2 SOFT PASTEL SPLASH COLORS: ${palette}.`,
    'CRITICAL LINE STYLE: The entire drawing MUST be drawn with ONE SINGLE CONTINUOUS UNBROKEN pure black monoline ink line (#000000) of uniform medium-bold weight from start to finish without lifting the pen — every contour, vessel, garnish, and steam curl connects seamlessly with graceful flowing loops, zero disconnected lines or floating dots.',
    'COLOR SPLASH STYLE (MAX 2 PASTEL COLORS): Behind and loosely overlapping the key food elements, add an airy, rough, artistic off-register watercolor/gouache splash using ONLY those 2 soft pastel colors — intentionally loose, organic, drifting slightly outside the black ink outlines (NOT neatly filled inside the lines like a coloring book). Keep the washes light, luminous, translucent pastel, leaving generous untouched pure white space around the dish.',
    'FULL-BLEED SOLID PURE WHITE BACKGROUND (#FFFFFF) extending completely to all four edges of the image — strictly NO card edge, NO paper mat, NO border, NO drop shadow, NO third color, NO heavy dark paint, NO gray shadows, NO hatching, NO stippling, NO photorealism, NO paper grain, NO hands, NO text, NO letters, NO numbers, NO logos.',
    opts.vegetarian === false
      ? 'Depict only what the recipe contains.'
      : 'Strictly vegetarian: no meat, poultry, fish, or bones.',
    'Modern Parisian bistro / editorial cookbook risograph-meets-one-line aesthetic, uncluttered and instantly distinguishable even as a small thumbnail. Centered square 1:1 composition with generous 18% pure white margin on all four sides so nothing clips the edge.',
    note ? `Fix this issue from the previous attempt: ${note}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export const DISH_CHECK_SCHEMA = {
  type: 'OBJECT',
  properties: {
    showsDish: { type: 'BOOLEAN' },
    isPastelOneLineArt: { type: 'BOOLEAN' },
    hasBorderOrFrame: { type: 'BOOLEAN' },
    hasText: { type: 'BOOLEAN' },
    reason: { type: 'STRING' },
  },
  required: ['showsDish', 'isPastelOneLineArt', 'hasBorderOrFrame', 'hasText', 'reason'],
};

export const dishCheckQuestion = title =>
  `Evaluate this illustration for the recipe "${title}": 1) showsDish: does it depict a recognizable dish/drink illustration appropriate for "${title}"? 2) isPastelOneLineArt: is it a clean minimalist black-ink continuous line drawing accented with only 1-2 soft pastel watercolor splashes on a pure white background (NOT photorealistic, NOT heavily painted, NOT rainbow/many colors)? 3) hasBorderOrFrame: is there any visible rectangular card border, paper frame, or drop shadow around the outer edges of the image? 4) hasText: is there any text, letters, numbers, or watermark?`;
