/**
 * Send Noods house style for generated recipe artwork — the single source of truth used by both
 * scripts/generate-dish-photos.mjs (CLI) and api/dish-photo.ts (in-app).
 *
 * House style: Minimalist continuous single-line (one-line) pure black ink drawing on pure white
 * (#FFFFFF), zero shading, zero color, zero text — blends into Light mode via mix-blend-multiply
 * and auto-inverts cleanly to chalk-white in Dark mode.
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

/**
 * @param {{ title: string, collections?: string[], lines?: string[], steps?: string[] }} r
 * @param {string} [note] extra guidance, e.g. a mistake to avoid
 * @param {{ vegetarian?: boolean }} [opts] set vegetarian=false only for recipes that really contain meat/fish
 */
export function buildDishPhotoPrompt(r, note, opts = {}) {
  const cols = (r.collections || []).join(', ');
  const text = `${r.title || ''} ${cols}`.toLowerCase();
  const isDrink = /cocktail|drink|martini|margarita|spritz|nimbu|shikanji|lassi|cooler|jaljeera|mimosa|chai-tea-ni|carajillo|temperance|old fashioned|negroni|mojito|paloma/i.test(text);
  const isDessert = /dessert|cake|cookie|brownie|halwa|laddu|jamun|kheer|shrikhand|pak|tart|pudding|mousse|pie|gelato|ice cream/i.test(text);
  const ingredients = (r.lines || [])
    .map(clean)
    .filter(s => s && !/^(salt|water|oil|ghee|butter|sugar|ice)\b/i.test(s))
    .slice(0, 7)
    .join(', ');

  const framing = isDrink
    ? 'Depict a single drink in its authentic glassware (coupe, margarita, rocks, martini, or highball glass) with a liquid surface wave and its signature garnish (citrus slice, chili, herb sprig, or stirrer) all flowing smoothly from the same unbroken line.'
    : isDessert
    ? 'Depict the plated dessert or sweet bowl with its unmistakable silhouette and signature garnish drawn cleanly in one graceful unbroken contour.'
    : 'Depict the dish served in its authentic traditional vessel (shallow ceramic bowl, deep noodle bowl with chopsticks, wide plate, folded crepe/taco/flatbread, skillet, or sandwich) showing unmistakable simplified silhouettes of its key recognizable elements, plus a delicate single-line curl of steam if served hot.';

  return [
    `Minimalist ONE-LINE CONTINUOUS DRAWING of "${r.title}"${cols ? ` (${cols})` : ''}.`,
    ingredients ? `Key recognizable dish cues: ${ingredients}.` : '',
    framing,
    'CRITICAL STYLE RULES: The entire illustration MUST be drawn with ONE SINGLE CONTINUOUS UNBROKEN pure black ink line (#000000) from start to finish without ever lifting the pen off the paper — every shape, rim, garnish, utensil, and curve must connect seamlessly through graceful flowing loops and shared contours, with ZERO disconnected strokes, ZERO floating dots, ZERO scattered specks, and ZERO detached lines.',
    'Pure uniform medium-bold black monoline ink (#000000) on a flat solid pure white background (#FFFFFF).',
    'Strictly NO shading, NO gray tones, NO gradients, NO hatching, NO cross-hatching, NO stippling, NO filled black areas, NO color, NO paper texture, NO table lines, NO frames or borders, NO hands, NO people, NO text, NO letters, NO numbers, NO logos.',
    opts.vegetarian === false
      ? 'Depict only what the recipe contains.'
      : 'Strictly vegetarian: no meat, poultry, fish, or bones.',
    'Clean, witty, uncluttered modern editorial café menu one-line art (Picasso single-line contour aesthetic), instantly readable even as a small thumbnail. Centered square 1:1 composition with generous 18% empty white margin on all four sides so nothing touches or clips the edge.',
    note ? `Fix this issue from the previous attempt: ${note}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export const DISH_CHECK_SCHEMA = {
  type: 'OBJECT',
  properties: {
    showsDish: { type: 'BOOLEAN' },
    isMinimalBlackLineArt: { type: 'BOOLEAN' },
    hasText: { type: 'BOOLEAN' },
    reason: { type: 'STRING' },
  },
  required: ['showsDish', 'isMinimalBlackLineArt', 'hasText', 'reason'],
};

export const dishCheckQuestion = title =>
  `Evaluate this illustration for the recipe "${title}": 1) showsDish: does it depict a recognizable dish/drink illustration appropriate for "${title}" (not an unrelated object)? 2) isMinimalBlackLineArt: is it a clean minimalist black-ink line drawing on a pure white background with NO color, NO photorealism, NO gray shading, and NO outer border box? 3) hasText: is there any text, letters, numbers, or watermark?`;
