import type { Recipe } from '../types/recipe';
import { FIRST_RECIPE } from './routes';

// Group related recipes together. Keep the first spread stable while the
// synced library loads, and keep the open recipe identified by slug.
const opening = [FIRST_RECIPE, 'soba-noodle-salad', 'vegetable-pad-thai', 'miso-soup'];
export function bookOrder(recipes: Recipe[]) {
  const rank = (r: Recipe) => opening.includes(r.slug) ? opening.indexOf(r.slug) : opening.length;
  return [...recipes].sort((a, b) =>
    rank(a) - rank(b) ||
    (a.collections[0] || '').localeCompare(b.collections[0] || '') ||
    a.title.localeCompare(b.title)
  );
}

const illustrations = import.meta.glob<string>('../assets/book/*.webp', { eager: true, query: '?url', import: 'default' });
export const art = (name: string) => illustrations['../assets/book/' + name + '.webp'];
export function dishArt(recipe: Recipe) {
  // Newly imported recipes retain full book support before a painting exists.
  if (art(recipe.slug)) return art(recipe.slug);
  return art('method-' + methodIcon(recipe.steps.join(' '), recipe));
}

type IngredientSection = { title: string; items: string[] };

export function ingredientSections(r: Recipe): IngredientSection[] {
  const groups: IngredientSection[] = [];
  // Some notes pack a sauce or garnish list onto a single line.
  if (r.slug === FIRST_RECIPE && r.lines.length === 5 && r.lines[1].t.startsWith('Sauce:')) {
    const [noodles, sauce, slaw, cucumber, finish] = r.lines;
    return [
      { title: 'The noodles', items: [noodles.t, slaw.t, cucumber.t] },
      { title: 'To finish', items: finish.t.split(/;\s*/) },
      { title: 'Peanut sauce', items: sauce.t.slice(7).split(/,\s*/) },
    ];
  }
  for (const line of r.lines) {
    if (line.h) groups.push({ title: line.t, items: [] });
    else {
      if (!groups.length) groups.push({ title: 'Ingredients', items: [] });
      groups[groups.length - 1].items.push(line.t);
    }
  }
  return groups;
}

const decorations: [RegExp, number][] = [
  [/peanut/, 0], [/chill?i oil/, 2], [/chill?i/, 1], [/soy sauce/, 3], [/cinnamon|star anise/, 4],
  [/spring onion|scallion/, 5], [/carrot/, 6], [/cilantro|coriander/, 7], [/ginger|garlic/, 8],
  [/lemon|mint/, 9], [/coffee|espresso/, 10], [/strawberr/, 11], [/masala|cumin/, 12],
  [/tomato|basil/, 13], [/lime/, 14],
];
export function decoration(r: Recipe, index = 0) {
  const lines = r.lines.map(line => line.t.toLowerCase()).join(' ');
  const matches = decorations.filter(([ingredient]) => ingredient.test(lines));
  const match = matches[index];
  return match ? art('deco-' + match[1]) : undefined;
}

const techniques: [RegExp, string][] = [
  [/rest|chill\b|cool completely|refrigerate|freeze|marinate/, 'rest'],
  [/glass.*ice|add ice|ice cubes/, 'stir'],
  [/cinnamon|nutmeg/, 'grind'],
  [/soak|wash|rinse/, 'soak'],
  [/mortar|pestle|grind.*spice|crush.*spice/, 'grind'],
  [/steam.*milk|froth|foam|add milk/, 'milk'],
  [/pull.*shot|espresso/, 'espresso'],
  [/brew|coffee|\btea\b/, 'brew'],
  [/butter.*melt|melt.*butter/, 'butter'],
  [/whisk.*eggs?|beat.*eggs?|scramble/, 'eggs'],
  [/toast.*bread|bread.*toast|toast.*bagel/, 'toast'],
  [/lentil|\bdal\b|chickpeas|kidney beans|black beans/, 'lentils'],
  [/salad/, 'salad'],
  [/soup|stock|broth|dashi|ladle/, 'ladle'],
  [/roll|flatten|sheet|fold.*dough/, 'roll'],
  [/knead|flour|dough|proof|batter/, 'knead'],
  [/roast|oven|grill|bake|broil/, 'roast'],
  [/blend|process|purée|puree|grind/, 'blend'],
  [/whisk|dress|sauce|stir together|mix|combine/, 'whisk'],
  [/chop|cut|dice|peel|slice|trim|mince|prep|wontons|dumplings/, 'chop'],
  [/toss|stir.fry|sauté|saute/, 'toss'],
  [/fry|sear|temper|skillet|\bpan\b|\boil\b|toast/, 'fry'],
  [/rice|pulao/, 'rice'],
  [/drain|rinse|strain|sieve/, 'strain'],
  [/simmer|curry|stew|pressure|spice|dal\b/, 'simmer'],
  [/boil|cook|steam|heat|water|steep/, 'water'],
];
const cocktails: [RegExp, string][] = [
  [/strain|pour.*glass/, 'pour'],
  [/stir|muddle|ice.*glass/, 'stir'],
  [/rim|squeeze|juice.*lemon/, 'citrus'],
  [/measure|add|combine|jigger/, 'measure'],
  [/shake|shaker/, 'shake'],
];
function methodIcon(text: string, r: Recipe) {
  const value = text.toLowerCase();
  const primary = value.split(/[,.;]/)[0];
  const drink = /cocktail|drink/i.test(r.collections.join(' '));
  if (drink) {
    const bar = cocktails.find(([match]) => match.test(primary));
    if (bar) return bar[1];
  }
  return (techniques.find(([match]) => match.test(primary)) || techniques.find(([match]) => match.test(value)))?.[1]
    || (drink ? 'shake' : 'chop');
}

// A few imports have truncated two-word cell labels. Give those spreads
// editorial headings while keeping the underlying directions verbatim.
const headings: Record<string, string[]> = {
  [FIRST_RECIPE]: ['Cook the noodles', 'Whisk the sauce', 'Toss together', 'Garnish & serve'],
  'christmas-mocha': ['Fill glass with ice', 'Melt chocolate', 'Stir in spices', 'Add milk', 'Steam the milk', 'Pour over ice'],
  'bhindi-masala-gravy': ['Prep okra', 'Sear okra', 'Sauté aromatics', 'Bloom spices', 'Whisk in yogurt', 'Simmer gravy', 'Fold in okra', 'Season & serve'],
  'maharashtrian-bharli-vangi': ['Trim eggplants', 'Mix stuffing', 'Stuff eggplants', 'Temper seeds', 'Steam eggplants', 'Flip & braise', 'Simmer & finish'],
  'sesame-ginger-tofu-and-veggie-stir-fry': ['Press & cut tofu', 'Heat oil', 'Sear tofu', 'Stir-fry vegetables', 'Toss & serve'],
  'sweet-corn-egg-drop-soup': ['Steam corn & eggs', 'Blend corn', 'Sauté aromatics', 'Brown onion', 'Cook the corn', 'Bring to a boil', 'Thicken soup', 'Swirl in eggs', 'Garnish', 'Serve hot'],
};
export function directions(r: Recipe) {
  const custom = headings[r.slug];
  return r.steps.map((text, i) => {
    const cell = r.cells.find(c => c.step === i);
    const label = cell?.label || (r.cells.length === r.steps.length ? r.cells[i].label : '');
    const edited = custom?.length === r.steps.length && custom[i];
    const title = edited || label.replace(/\bw\//gi, 'with ') || text.split(' ')[0].replace(/[,.:]$/, '');
    const last = i === r.steps.length - 1;
    const img = r.slug === FIRST_RECIPE && edited ? art('method-' + ['boil', 'whisk', 'toss', 'noodles'][i]) :
      last ? dishArt(r) : art('method-' + methodIcon(title + '. ' + text, r));
    return { title, text, img };
  });
}

// Decode the nearby artwork ahead of a turn. Keep the browser's image cache
// in charge of eviction rather than retaining the entire book in memory.
export function warmIllustrations(recipes: Recipe[]) {
  const sources = new Set<string>();
  for (const r of recipes) {
    sources.add(dishArt(r));
    const garnish = decoration(r);
    if (garnish) sources.add(garnish);
    if (r.slug === FIRST_RECIPE) sources.add(art('deco-1'));
    for (const step of directions(r)) sources.add(step.img);
  }
  for (const src of sources) {
    const image = new Image();
    image.fetchPriority = 'low';
    image.src = src;
    image.decode().catch(() => { /* Regular image loading can retry. */ });
  }
}
