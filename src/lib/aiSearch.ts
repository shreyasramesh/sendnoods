import type { Recipe } from '../types/recipe';
import { enrichRecipe } from './planner';
import {
  normalizePantryInput,
  pantryMatchForRecipe,
  recipeIngredients,
  type Aisle,
} from './ingredients';

export interface AiSearchPick {
  slug: string;
  why: string;
  badge?: string;
}

export interface AiSearchResult {
  summary: string;
  picks: AiSearchPick[];
  followUps: string[];
}

export interface ParsedPantryItem {
  id: string;
  key: string;
  name: string;
  spokenAs?: string;
  quantity: string;
  action: 'update' | 'add_permanent' | 'remove';
  aisle: Aisle;
  selected: boolean;
}

/** Heuristic from netflix-reco: natural-language cravings / multi-word ingredient requests trigger AI search */
export function looksLikeAiQuery(q: string): boolean {
  const trimmed = q.trim();
  if (!trimmed) return false;
  if (trimmed.split(/\s+/).length >= 3) return true;
  return /\b(pantry|crav|spicy|creamy|cozy|comfort|quick|easy|light|healthy|protein|crispy|sweet|sour|refreshing|dinner|lunch|snack|drink|cocktail|with|using|have|leftover|warm|cold|rainy|date)\b/i.test(
    trimmed
  );
}

/** Build compact catalog payload + call /api/ai-search */
export async function runAiRecipeSearch(opts: {
  query: string;
  mode?: 'auto' | 'pantry' | 'craving';
  recipes: Recipe[];
  inKitchen: (key: string) => boolean;
  pantryCatalog: Array<{ key: string; name: string }>;
  kitchenQty?: Record<string, string>;
  limit?: number;
  signal?: AbortSignal;
}): Promise<AiSearchResult> {
  const pantry = opts.pantryCatalog
    .filter(item => opts.inKitchen(item.key))
    .map(item => ({ name: item.name, qty: opts.kitchenQty?.[item.key] || undefined }));

  const catalog = opts.recipes.map(r => {
    const en = enrichRecipe(r);
    const match = pantryMatchForRecipe(r, opts.inKitchen);
    const ing = [...new Set(recipeIngredients(r).map(u => u.name))].slice(0, 12);
    return {
      slug: r.slug,
      title: r.title,
      col: r.collections[0] || 'Cookbook',
      mins: en.timeMinutes,
      ing,
      have: match.have,
      total: match.total,
    };
  });

  const res = await fetch('/api/ai-search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: opts.signal,
    body: JSON.stringify({
      query: opts.query,
      mode: opts.mode || 'auto',
      pantry,
      catalog,
      limit: opts.limit || 12,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `AI search failed (${res.status})`);
  return {
    summary: data.summary || '',
    picks: Array.isArray(data.picks) ? data.picks : [],
    followUps: Array.isArray(data.followUps) ? data.followUps : [],
  };
}

/** Parse spoken or typed pantry dictation into normalized, deduplicated American/Western pantry items */
export async function parseVoicePantryItems(transcript: string): Promise<ParsedPantryItem[]> {
  const res = await fetch('/api/pantry-parse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Could not parse pantry items (${res.status})`);

  const rawItems: Array<{
    name: string;
    spokenAs?: string | null;
    quantity?: string;
    action?: 'update' | 'add_permanent' | 'remove';
    aisle?: Aisle;
  }> = Array.isArray(data.items) ? data.items : [];

  // Dedupe via canonical Western key so "brinjal" + "eggplant" NEVER repeat
  const byKey = new Map<string, ParsedPantryItem>();
  rawItems.forEach((raw, idx) => {
    const norm = normalizePantryInput(raw.name);
    const spoken = raw.spokenAs && raw.spokenAs.toLowerCase() !== norm.name.toLowerCase()
      ? raw.spokenAs
      : norm.normalizedFrom;
    const existing = byKey.get(norm.key);
    if (existing) {
      if (!existing.quantity && raw.quantity) existing.quantity = raw.quantity;
      if (raw.action === 'add_permanent') existing.action = 'add_permanent';
      return;
    }
    byKey.set(norm.key, {
      id: `${norm.key}-${idx}`,
      key: norm.key,
      name: norm.name,
      spokenAs: spoken,
      quantity: (raw.quantity || '').trim(),
      action: raw.action || 'update',
      aisle: raw.aisle || norm.aisle,
      selected: true,
    });
  });

  return [...byKey.values()];
}
