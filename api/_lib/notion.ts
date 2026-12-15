/** Minimal Notion API client + recipe-page parser for the Notion → YessChef sync. */
import { HttpError } from './server.js';

const NOTION_VERSION = '2022-06-28';

function token(): string {
  const t = process.env.NOTION_TOKEN;
  if (!t) throw new HttpError(500, 'NOTION_TOKEN is not set on the server.');
  return t;
}

export async function notion<T = any>(path: string, body?: unknown, attempt = 0): Promise<T> {
  const r = await fetch(`https://api.notion.com/v1/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Authorization: `Bearer ${token()}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (r.status === 429 && attempt < 4) {
    const wait = Number(r.headers.get('retry-after') || '1') * 1000;
    await new Promise(res => setTimeout(res, wait));
    return notion<T>(path, body, attempt + 1);
  }
  const json = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401) throw new HttpError(500, 'Notion rejected NOTION_TOKEN.');
    throw new HttpError(502, `Notion: ${json?.message || r.status}`);
  }
  return json as T;
}

type Block = { id: string; type: string; has_children?: boolean; [k: string]: any };

export async function listChildren(blockId: string): Promise<Block[]> {
  const out: Block[] = [];
  let cursor: string | undefined;
  do {
    const d = await notion<{ results: Block[]; has_more: boolean; next_cursor?: string }>(
      `blocks/${blockId}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`
    );
    out.push(...d.results);
    cursor = d.has_more ? d.next_cursor : undefined;
  } while (cursor);
  return out;
}

export const plain = (rich: Array<{ plain_text?: string }> = []) => rich.map(r => r.plain_text ?? '').join('').trim();
const links = (rich: Array<{ href?: string | null }> = []) => rich.map(r => r.href).filter(Boolean) as string[];

export interface NotionPageMeta {
  id: string; // dashed
  title: string;
  lastEdited: string;
  parentId: string | null;
}

/** Every page the integration can see, newest edits first. */
export async function searchAllPages(): Promise<NotionPageMeta[]> {
  const out: NotionPageMeta[] = [];
  let cursor: string | undefined;
  do {
    const d = await notion<{ results: any[]; has_more: boolean; next_cursor?: string }>('search', {
      page_size: 100,
      filter: { property: 'object', value: 'page' },
      sort: { direction: 'descending', timestamp: 'last_edited_time' },
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    for (const p of d.results) {
      if (p.archived || p.in_trash) continue;
      const titleProp = Object.values(p.properties || {}).find((v: any) => v.type === 'title') as any;
      out.push({ id: p.id, title: plain(titleProp?.title), lastEdited: p.last_edited_time, parentId: p.parent?.page_id ?? null });
    }
    cursor = d.has_more ? d.next_cursor : undefined;
  } while (cursor);
  return out;
}

/**
 * Section pages under the cookbook root:
 * - Always includes child pages under Recipes / Meal Planning / Drinks (excluding non-recipe docs).
 * - Future-proof: ALSO includes any child page under ANY heading (e.g. Day-to-day → Starters, Salads & Sides,
 *   or any future category heading) whenever it contains child recipe pages!
 */
export async function discoverSections(
  rootId: string,
  allPages?: NotionPageMeta[]
): Promise<Array<{ id: string; title: string }>> {
  const RECIPE_HEADINGS = /^(recipes|meal planning|drinks|starters|salads|sides|cocktails|beverages|snacks|mains|entrees|desserts)$/i;
  const SKIP = /wine|app build spec|groceries|whole foods|teardown|standards|plant based/i;

  const parentIdsWithChildren = new Set<string>();
  if (allPages) {
    for (const p of allPages) {
      if (p.parentId) parentIdsWithChildren.add(undash(p.parentId));
    }
  }

  const sections: Array<{ id: string; title: string }> = [];
  const seen = new Set<string>();
  let inRecipes = false;

  const collect = async (blocks: Block[]) => {
    for (const b of blocks) {
      if (b.type.startsWith('heading_')) {
        inRecipes = RECIPE_HEADINGS.test(plain(b[b.type].rich_text));
      } else if (b.type === 'column_list') {
        const cols = await listChildren(b.id);
        for (const col of cols) {
          await collect(await listChildren(col.id));
        }
      } else if (b.type === 'child_page') {
        const title = b.child_page.title;
        const cleanId = undash(b.id);
        if (seen.has(cleanId) || SKIP.test(title)) continue;
        const hasChildRecipes = parentIdsWithChildren.has(cleanId);
        if (inRecipes || hasChildRecipes) {
          seen.add(cleanId);
          sections.push({ id: b.id, title });
        }
      }
    }
  };

  await collect(await listChildren(rootId));
  return sections;
}

export interface InlineNotionDrink {
  title: string;
  servesText: string | null;
  sourceText: string | null;
  sourceUrl: string | null;
  ingredients: string[];
  steps: string[];
  hash: string;
}

function quickHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

const DRINK_METHOD_START_RE =
  /^(dry\s+shake|shake|stir|combine|warm|milk-clarify|strain|fine[- ]strain|pour|build|muddle|top\s+with|garnish|fat-wash|serve|layer|blend|whisk|add\s+all|add\s+the|make\s+the)\b/i;

/**
 * Parses inline cocktail/drink recipes written inside a single Notion page ("Cocktails to Try"),
 * supporting both structured (heading + Ingredients + Steps) and compact (heading + bullets / middle-dot paragraph) entries.
 */
export async function parseInlineDrinksPage(pageId: string): Promise<InlineNotionDrink[]> {
  const blocks = await listChildren(pageId);
  const drinks: InlineNotionDrink[] = [];

  type DraftDrink = {
    title: string;
    servesText: string | null;
    sourceText: string | null;
    sourceUrl: string | null;
    mode: 'auto' | 'ing' | 'steps';
    ingredients: string[];
    steps: string[];
    raw: string[];
  };

  let cur: DraftDrink | null = null;
  let currentGroupSource: string | null = null;

  const flush = () => {
    if (!cur) return;
    if (cur.ingredients.length > 0 && cur.steps.length > 0) {
      drinks.push({
        title: cur.title,
        servesText: cur.servesText || 'Makes 1 · Prep 5 min',
        sourceText: cur.sourceText || currentGroupSource,
        sourceUrl: cur.sourceUrl,
        ingredients: cur.ingredients,
        steps: cur.steps,
        hash: quickHash(cur.raw.join('\n')),
      });
    }
    cur = null;
  };

  const GROUP_BANNER_RE = /^kricket club\b|^crossroads kitchen\b|^drifter'?s joint\b|^non-alcoholic\b|^spiritless\b|^mocktails?\b/i;

  for (const b of blocks) {
    const data = b[b.type] || {};
    const t = plain(data.rich_text);
    const urls = links(data.rich_text);
    if (!t) continue;

    if (b.type === 'heading_2' || b.type === 'heading_3') {
      if (/^ingredients?$/i.test(t)) {
        if (cur) cur.mode = 'ing';
        continue;
      }
      if (/^(steps?|method|directions?)$/i.test(t)) {
        if (cur) cur.mode = 'steps';
        continue;
      }
      if (GROUP_BANNER_RE.test(t) && !/\(/.test(t)) {
        flush();
        if (/^(kricket club|crossroads kitchen|drifter'?s joint)/i.test(t)) {
          currentGroupSource = t.replace(/:$/, '').trim();
        }
        continue;
      }
      flush();
      cur = {
        title: t.replace(/:$/, '').trim(),
        servesText: null,
        sourceText: null,
        sourceUrl: null,
        mode: 'auto',
        ingredients: [],
        steps: [],
        raw: [t],
      };
      continue;
    }

    if (!cur) continue;
    cur.raw.push(t);

    if (/^(shopping|fat|meal|tags?)\s*:/i.test(t) && !t.includes('\n')) continue;
    if (/^source\s*:/i.test(t) && !t.includes('\n')) {
      const cleaned = t.replace(/^source:\s*/i, '').trim();
      if (!cur.sourceText) cur.sourceText = cleaned;
      const u = cleaned.match(/https?:\/\/[^\s)>,]+/i)?.[0] || urls[0] || null;
      if (u && !cur.sourceUrl) cur.sourceUrl = u;
      continue;
    }
    if (/^(makes|serves)\b/i.test(t) && t.length < 70) {
      if (!cur.servesText) cur.servesText = t;
      continue;
    }

    if (cur.mode === 'ing') {
      if (b.type === 'bulleted_list_item' || b.type === 'numbered_list_item' || b.type === 'paragraph') {
        cur.ingredients.push(t);
      }
      continue;
    }
    if (cur.mode === 'steps') {
      if (b.type === 'numbered_list_item' || b.type === 'bulleted_list_item' || b.type === 'paragraph') {
        cur.steps.push(t);
      }
      continue;
    }

    // Compact auto-mode (Kricket Club / Drifter's Joint style)
    if (b.type === 'bulleted_list_item') {
      // Single-bullet full spec like "Gold Rush — 2 oz bourbon, 1 oz fresh lemon juice, 3/4 oz honey syrup. Shake with ice..."
      if (t.includes('—') && /\.\s+(?:shake|stir|combine|dry\s+shake|strain|pour)/i.test(t)) {
        const afterDash = t.split('—').slice(1).join('—').trim();
        const dotIdx = afterDash.search(/\.\s+(?:shake|stir|combine|dry\s+shake|strain|pour)/i);
        if (dotIdx !== -1) {
          const ingPart = afterDash.slice(0, dotIdx);
          const stepPart = afterDash.slice(dotIdx + 1).trim();
          ingPart
            .split(/,\s*/)
            .map(s => s.trim())
            .filter(Boolean)
            .forEach(item => cur!.ingredients.push(item));
          if (stepPart) cur.steps.push(stepPart);
          continue;
        }
      }
      if (DRINK_METHOD_START_RE.test(t)) cur.steps.push(t);
      else cur.ingredients.push(t);
    } else if (b.type === 'numbered_list_item') {
      cur.steps.push(t);
    } else if (b.type === 'paragraph') {
      const lines = t
        .split(/\n+/)
        .map(l => l.trim())
        .filter(Boolean);
      for (const ln of lines) {
        if (/^source\s*:/i.test(ln)) {
          if (!cur.sourceText) cur.sourceText = ln.replace(/^source:\s*/i, '').trim();
        } else if (ln.includes('·') && !DRINK_METHOD_START_RE.test(ln)) {
          ln.split('·')
            .map(s => s.trim())
            .filter(Boolean)
            .forEach(item => cur!.ingredients.push(item));
        } else if (DRINK_METHOD_START_RE.test(ln)) {
          cur.steps.push(ln);
        } else if (cur.ingredients.length > 0) {
          cur.steps.push(ln);
        }
      }
    }
  }

  flush();
  return drinks;
}

export interface ParsedNotionRecipe {
  servesText: string | null;
  sourceText: string | null;
  sourceUrl: string | null;
  youtubeUrl: string | null;
  ingredientSections: Array<{ name: string | null; items: string[] }>;
  steps: string[];
  /** Everything as plain text, for the AI fallback */
  text: string;
}

const SOURCE_LINE_RE =
  /^(?:source\s*:|credit\s*:|recipe\s+by\s*:?|originally\s+from\b|adapted\s+from\b|inspired\s+by\b|based\s+on\b|recreation\s+of\b|from\s+(?:the\s+)?(?:youtube|video|chef|blog|menu|book|restaurant|cafe|nyt|bon\s+app|serious\s+eats|hebbar|your\s+food\s+lab|crossroads|kricket)\b)/i;

/** Turn a recipe page's blocks into ingredients/steps (expects "Ingredients" and "Steps"/"Method" headings). */
export async function parseRecipePage(pageId: string): Promise<ParsedNotionRecipe> {
  const blocks: Array<{ b: Block; depth: number }> = [];
  const walk = async (id: string, depth: number) => {
    for (const b of await listChildren(id)) {
      blocks.push({ b, depth });
      // Toggles / columns / nested lists hold real content one level down
      if (b.has_children && depth < 2 && !['child_page', 'child_database'].includes(b.type)) await walk(b.id, depth + 1);
    }
  };
  await walk(pageId, 0);

  let mode: 'pre' | 'ing' | 'steps' | 'other' = 'pre';
  let servesText: string | null = null;
  let sourceText: string | null = null;
  let sourceUrl: string | null = null;
  let youtubeUrl: string | null = null;
  const sections: Array<{ name: string | null; items: string[] }> = [{ name: null, items: [] }];
  const steps: string[] = [];
  const text: string[] = [];

  for (const { b } of blocks) {
    const data = b[b.type] || {};
    const t = plain(data.rich_text);
    const urls = links(data.rich_text);
    const yt = [...urls, t].join(' ').match(/https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)[\w-]{11}[^\s)]*/);
    if (yt && !youtubeUrl) youtubeUrl = yt[0];
    if (b.type === 'video' || b.type === 'embed' || b.type === 'bookmark') {
      const u = data.url || data.external?.url;
      if (u && /youtu/.test(u) && !youtubeUrl) youtubeUrl = u;
      if (u && /^https?:\/\//i.test(u) && !sourceUrl) sourceUrl = u;
      continue;
    }
    if (t) text.push(b.type.startsWith('heading_') ? `\n## ${t}` : t);
    if (b.type === 'divider') {
      if (mode === 'ing' || mode === 'steps') mode = 'other';
      continue;
    }

    if (b.type.startsWith('heading_')) {
      if (/ingredient/i.test(t)) mode = 'ing';
      else if (/step|method|direction|instruction|process|how to/i.test(t)) mode = 'steps';
      else if (mode === 'ing') sections.push({ name: t.replace(/:$/, ''), items: [] });
      else mode = 'other';
      continue;
    }
    if (!t) continue;

    // Split multi-line metadata paragraphs (e.g. "Shopping: ...\nFat: ...\nSource: ...\nServes ...")
    if (mode === 'pre' || mode === 'other') {
      const subLines = t.split(/\n+/).map(l => l.trim()).filter(Boolean);
      for (const ln of subLines) {
        if (/^(serves|makes)\b/i.test(ln) && !servesText) {
          servesText = ln;
        } else if (SOURCE_LINE_RE.test(ln) && !sourceText) {
          const cleaned = ln.replace(/^source\s*:\s*/i, '').trim();
          sourceText = cleaned;
          const inlineUrl = cleaned.match(/https?:\/\/[^\s)>,]+/i)?.[0] || urls.find(u => /^https?:\/\//i.test(u)) || null;
          if (inlineUrl && !sourceUrl) sourceUrl = inlineUrl;
        }
      }
      continue;
    }

    // Cookbook metadata lines ("Meal: …", "Fat: …") are never ingredients or steps
    if (/^(meal|fat|shopping|source|accompaniment|cuisine|tags?)\s*:/i.test(t)) {
      if (/^source\s*:/i.test(t) && !sourceText) {
        const cleaned = t.replace(/^source\s*:\s*/i, '').trim();
        sourceText = cleaned;
        const inlineUrl = cleaned.match(/https?:\/\/[^\s)>,]+/i)?.[0] || urls.find(u => /^https?:\/\//i.test(u)) || null;
        if (inlineUrl && !sourceUrl) sourceUrl = inlineUrl;
      }
      continue;
    }

    const isItem = ['bulleted_list_item', 'numbered_list_item', 'to_do'].includes(b.type);
    if (mode === 'ing') {
      if (!isItem && /:$/.test(t) && t.length < 40) sections.push({ name: t.replace(/:$/, ''), items: [] });
      else if (isItem || b.type === 'paragraph') sections[sections.length - 1].items.push(t);
    } else if (mode === 'steps') {
      if (isItem || b.type === 'paragraph') steps.push(t);
    }
  }

  return {
    servesText,
    sourceText: sourceText ? shortenSource(sourceText) : null,
    sourceUrl: sourceUrl || youtubeUrl,
    youtubeUrl,
    ingredientSections: sections.filter(s => s.items.length),
    steps,
    text: text.join('\n'),
  };
}

function shortenSource(raw: string): string {
  const t = raw.replace(/^source\s*:\s*/i, '').trim();
  if (/crossroads kitchen/i.test(t)) return 'Crossroads Kitchen';
  if (/noor baqtiar/i.test(t)) return 'Noor Baqtiar';
  if (/panacea palm/i.test(t)) return 'Panacea Palm';
  if (/jane on fillmore/i.test(t)) return 'Jane on Fillmore';
  if (/bon app[eé]tit/i.test(t)) return 'Bon Appétit';
  if (/hebbar'?s kitchen/i.test(t)) return "Hebbar's Kitchen";
  if (/pick up limes/i.test(t)) return 'Pick Up Limes';
  if (/truffles on the rocks/i.test(t)) return 'Truffles On The Rocks';
  if (/drifter'?s joint/i.test(t)) return "Drifter's Joint";
  if (/kricket club/i.test(t)) return 'Kricket Club';
  if (/lava'?s kitchen/i.test(t)) return "Lava's Kitchen";
  if (/handwritten recipe card/i.test(t)) return 'Recipe Card';
  if (/cafe menu recreation/i.test(t)) return 'Seattle Cafe';
  if (/google search/i.test(t)) return 'Google Search';
  if (/your food lab/i.test(t)) return 'Your Food Lab';

  let s = t
    .replace(/https?:\/\/[^\s)>,]+/gi, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/["“][^"”]*["”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const recPoss = s.match(/^(?:recreation|adapted|inspired)\s+(?:of|from|by)\s+(?:the\s+)?([A-Z][\w'’.-]+(?:\s+[A-Z][\w'’.-]+){0,3})['’]s\b/i);
  if (recPoss) return recPoss[1].trim();
  const fromPlace = s.match(/\b(?:from|at|by)\s+([A-Z][\w'’.-]+(?:\s+[A-Z][\w'’.-]+){0,3})/);
  if (fromPlace) return fromPlace[1].trim();
  s = s.split(/[.;—–,]/)[0].trim();
  return s.split(/\s+/).filter(Boolean).slice(0, 4).join(' ');
}

export const undash = (id: string) => id.replace(/-/g, '');
