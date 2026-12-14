/**
 * Notion → YessChef sync.
 *
 *   GET  /api/notion-sync   — run by Vercel Cron (Authorization: Bearer $CRON_SECRET)
 *   POST /api/notion-sync   — run from the app ("Sync from Notion"), needs the app passcode
 *        body: { dryRun?: boolean, limit?: number }
 *
 * Watches the "Shrey the Cook" cookbook (NOTION_ROOT_PAGE_ID). Each section page (North Indian, Paneer, …)
 * maps to a collection. New recipe pages are added to the cloud library; edited pages are re-synced
 * (edits to the original 134 built-in recipes become cloud overrides with the same slug).
 * Sync state lives in Vercel Blob (state/notion-sync). Deleted pages are reported, never auto-deleted.
 */
import { gemini, geminiText, handle, HttpError, requirePasscode, slugify } from './_lib/server.js';
import { COMMON_RULES, draftSchema, normalizeDraft, type RecipeDraftResponse } from './_lib/recipeDraft.js';
import { discoverSections, parseInlineDrinksPage, parseRecipePage, searchAllPages, undash } from './_lib/notion.js';
import { readAllRecipes, readDoc, saveRecipe, writeDoc, type StoredRecipe } from './_lib/store.js';
import { generateDishPhoto } from './_lib/dishPhoto.js';
import { buildRecipeFromDraft } from '../shared/buildRecipe.js';

/** Slugs of the 28 built-in cocktails bundled in src/data/cocktails.ts so inline sync never duplicates them. */
const BUILTIN_COCKTAIL_SLUGS = new Set([
  'spicy-mango-margarita',
  'cardamom-espresso-martini',
  'masala-chai-old-fashioned',
  'temperance',
  'blakes-margherita',
  'electric-youth',
  'paper-plane',
  'carajillo-batched',
  'golden-detox',
  'the-night-manager',
  'chai-tea-ni',
  'lychee-on-the-beach',
  'paanwala',
  'miss-narangi',
  'the-neighbors-wife',
  'lets-get-cozy',
  'calcutta-express',
  'mr-figgin',
  'mint-remedy',
  'mimosa-bar',
  'aperol-spritz',
  'ananas-nimbu-pani',
  'bumble-bee-cooler',
  'lilikoi-jaljeera',
  'kesari-shikanji',
  'mango-lassi',
  'bees-knees',
  'espresso-martini-tequila',
]);

export const maxDuration = 300;

const ROOT = process.env.NOTION_ROOT_PAGE_ID || '50ee44c7-bf61-4bdf-8aa0-2217c9867ef7';
const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const TIME_BUDGET_MS = 220_000;

/** Notion section title → app collection name */
const SECTION_TO_COLLECTION: Record<string, string> = { 'Cocktails to Try': 'Cocktails & Drinks' };

interface SyncState {
  initialized: boolean;
  lastRun?: string;
  pages: Record<string, { slug: string; lastEdited: string; builtIn?: boolean }>;
}

type BuiltIn = { slug: string; collections: string[] };

async function loadBuiltIns(origin: string): Promise<Map<string, BuiltIn>> {
  const r = await fetch(`${origin}/recipes/recipes.json`, { cache: 'no-store' });
  if (!r.ok) throw new HttpError(502, 'Could not load the built-in recipe list.');
  const data = (await r.json()) as { recipes: Array<{ id?: string; slug: string; collections: string[] }> };
  return new Map(data.recipes.filter(x => x.id).map(x => [x.id!.replace(/-/g, ''), { slug: x.slug, collections: x.collections }]));
}

const parseMinutes = (re: RegExp, s: string | null) => {
  const m = s?.match(re);
  return m ? Number(m[1]) : null;
};

async function draftFromNotion(title: string, collection: string, parsed: Awaited<ReturnType<typeof parseRecipePage>>, collections: string[]) {
  const structured = parsed.ingredientSections.length > 0 && parsed.steps.length > 0;
  let draft: RecipeDraftResponse;
  if (structured) {
    // Page follows the cookbook format — keep every line verbatim
    draft = normalizeDraft(
      {
        title,
        summary: '',
        servings: parseMinutes(/serves\s+(\d+)/i, parsed.servesText),
        prepMinutes: parseMinutes(/prep\s+(\d+)/i, parsed.servesText),
        cookMinutes: parseMinutes(/cook\s+(\d+)/i, parsed.servesText),
        suggestedCollection: collection,
        vegetarian: true,
        nonVegetarianItems: [],
        ingredientSections: parsed.ingredientSections,
        steps: parsed.steps.map(text => ({
          text,
          label: '',
          startSeconds: null,
          endSeconds: null,
          timerMinutes: parseMinutes(/(\d+)\s*(?:–|-|to)?\s*\d*\s*min/i, text),
        })),
        tips: [],
        isRecipe: true,
      },
      { origin: 'name' },
      collections,
      title
    );
  } else {
    // Free-form page — let Gemini structure it, faithfully
    const json = await gemini(MODEL, {
      contents: [
        {
          parts: [
            {
              text: [
                `This is a recipe page from the cook's Notion cookbook, titled "${title}". Turn it into a structured recipe.`,
                'Keep the cook\u2019s own quantities and wording wherever possible; only fill genuine gaps.',
                '',
                'Rules:',
                COMMON_RULES(collections),
                '',
                'PAGE:',
                parsed.text.slice(0, 20000),
              ].join('\n'),
            },
          ],
        },
      ],
      generationConfig: { responseMimeType: 'application/json', responseSchema: draftSchema({ video: false, photo: false }), temperature: 0.2 },
    });
    draft = normalizeDraft(JSON.parse(geminiText(json) || '{}'), { origin: 'name' }, collections, title);
  }
  return draft;
}

async function run(request: Request, opts: { dryRun?: boolean; limit?: number; resync?: string[] }) {
  const started = Date.now();
  const origin = new URL(request.url).origin;
  const [pages, builtIns, cloud, stateDoc] = await Promise.all([
    searchAllPages(),
    loadBuiltIns(origin),
    readAllRecipes(),
    readDoc<SyncState>('notion-sync'),
  ]);
  const sections = await discoverSections(ROOT, pages);
  const state: SyncState = stateDoc || { initialized: false, pages: {} };
  const sectionById = new Map(sections.map(s => [s.id, s.title]));
  const collections = [...new Set([...sections.map(s => SECTION_TO_COLLECTION[s.title] || s.title), ...[...builtIns.values()].flatMap(b => b.collections)])];
  const cloudBySlug = new Map(cloud.map(r => [r.slug, r]));
  const usedSlugs = new Set([
    ...[...builtIns.values()].map(b => b.slug),
    ...BUILTIN_COCKTAIL_SLUGS,
    ...cloud.map(r => r.slug),
  ]);

  const recipePages = pages.filter(p => p.parentId && sectionById.has(p.parentId));
  const todo: Array<{ page: (typeof recipePages)[number]; kind: 'add' | 'update' }> = [];

  for (const page of recipePages) {
    const id = undash(page.id);
    const known = state.pages[id];
    const builtIn = builtIns.get(id);
    if (!known) {
      if (builtIn && !state.initialized) {
        // First run: the 134 exported recipes are already in the app — just remember where we are
        state.pages[id] = { slug: builtIn.slug, lastEdited: page.lastEdited, builtIn: true };
      } else {
        todo.push({ page, kind: builtIn ? 'update' : 'add' });
      }
    } else if (new Date(page.lastEdited) > new Date(known.lastEdited) || opts.resync?.includes(known.slug)) {
      todo.push({ page, kind: 'update' });
    }
  }

  // Also discover inline drinks inside "Cocktails to Try" (heading-delimited entries in a single page)
  const cocktailsSection = sections.find(s => /^cocktails to try$/i.test(s.title));
  const inlineDrinkTodos: Array<{
    drink: Awaited<ReturnType<typeof parseInlineDrinksPage>>[number];
    stateKey: string;
    kind: 'add' | 'update';
  }> = [];
  if (cocktailsSection) {
    const inlineDrinks = await parseInlineDrinksPage(cocktailsSection.id);
    for (const drink of inlineDrinks) {
      const noApos = drink.title.replace(/['’]/g, '');
      const baseSlug = slugify(drink.title) || 'cocktail';
      const noAposSlug = slugify(noApos);
      const strippedSlug = slugify(noApos.replace(/\s*\([^)]*\)\s*/g, ' ').trim());
      if (
        BUILTIN_COCKTAIL_SLUGS.has(baseSlug) ||
        BUILTIN_COCKTAIL_SLUGS.has(noAposSlug) ||
        BUILTIN_COCKTAIL_SLUGS.has(strippedSlug)
      ) {
        continue;
      }
      const stateKey = `cocktail:${baseSlug}`;
      const known = state.pages[stateKey];
      if (!known) {
        inlineDrinkTodos.push({ drink, stateKey, kind: cloudBySlug.has(baseSlug) ? 'update' : 'add' });
      } else if (known.lastEdited !== drink.hash || opts.resync?.includes(known.slug)) {
        inlineDrinkTodos.push({ drink, stateKey, kind: 'update' });
      }
    }
  }
  state.initialized = true;

  const seenIds = new Set([
    ...recipePages.map(p => undash(p.id)),
    ...inlineDrinkTodos.map(d => d.stateKey),
  ]);
  const missing = Object.entries(state.pages)
    .filter(([id]) => !id.startsWith('cocktail:') && !seenIds.has(id))
    .map(([, v]) => v.slug);

  const added: string[] = [];
  const updated: string[] = [];
  const failed: Array<{ title: string; error: string }> = [];
  const limit = Math.max(1, Math.min(opts.limit ?? 10, 50));

  if (!opts.dryRun) {
    let processed = 0;
    for (const { page, kind } of todo) {
      if (processed >= limit || Date.now() - started > TIME_BUDGET_MS) break;
      processed++;
      const id = undash(page.id);
      const sectionTitle = sectionById.get(page.parentId!)!;
      const collection = SECTION_TO_COLLECTION[sectionTitle] || sectionTitle;
      try {
        const parsed = await parseRecipePage(page.id);
        const draft = await draftFromNotion(page.title, collection, parsed, collections);
        if (!draft.steps.length) throw new Error('No steps found on the page.');
        const builtIn = builtIns.get(id);
        const prevSlug = state.pages[id]?.slug;
        let slug = builtIn?.slug || prevSlug;
        if (!slug) {
          const base = slugify(page.title) || 'notion-recipe';
          slug = base;
          for (let n = 2; usedSlugs.has(slug); n++) slug = `${base}-${n}`;
        }
        usedSlugs.add(slug);

        const recipe = buildRecipeFromDraft(
          {
            title: page.title,
            collection,
            servings: draft.servings,
            prepMinutes: draft.prepMinutes,
            cookMinutes: draft.cookMinutes,
            ingredientsText: draft.ingredientSections
              .map(s => [s.name ? `${s.name}:` : null, ...s.items].filter(Boolean).join('\n'))
              .join('\n\n'),
            steps: draft.steps.map(s => ({ text: s.text, label: s.label, startSeconds: null, timerMinutes: s.timerMinutes })),
          },
          {
            origin: 'notion',
            title: page.title,
            summary: parsed.sourceText || '',
            sourceText: parsed.sourceText || undefined,
            sourceUrl: parsed.sourceUrl || undefined,
            tips: draft.tips,
          },
          { slug, servesText: parsed.servesText || undefined }
        ) as unknown as StoredRecipe;

        // Built-in recipes keep their collections and photos (Your Food Lab / generated)
        if (builtIn) (recipe as any).collections = builtIn.collections.includes(collection) ? builtIn.collections : [collection, ...builtIn.collections];
        const previous = cloudBySlug.get(slug);
        if (previous?.photoUrl) recipe.photoUrl = previous.photoUrl;
        if (!builtIn && !recipe.photoUrl) {
          const yt = parsed.youtubeUrl?.match(/(?:v=|shorts\/|youtu\.be\/)([\w-]{11})/)?.[1];
          if (yt) recipe.photoUrl = `https://i.ytimg.com/vi/${yt}/maxresdefault.jpg`;
          else {
            try {
              recipe.photoUrl = await generateDishPhoto({
                slug,
                title: page.title,
                collections: [collection],
                lines: draft.ingredientSections.flatMap(s => s.items),
                steps: draft.steps.map(s => s.text),
              });
            } catch {
              /* photo is optional — the app falls back to a collection photo */
            }
          }
        }
        recipe.notionId = id;
        (recipe as any).notionLastEdited = page.lastEdited;
        await saveRecipe(recipe);
        state.pages[id] = { slug, lastEdited: page.lastEdited, builtIn: !!builtIn };
        (kind === 'add' ? added : updated).push(page.title);
      } catch (e) {
        failed.push({ title: page.title, error: e instanceof Error ? e.message : String(e) });
      }
    }

    // Sync inline cocktails from "Cocktails to Try"
    for (const { drink, stateKey, kind } of inlineDrinkTodos) {
      if (processed >= limit || Date.now() - started > TIME_BUDGET_MS) break;
      processed++;
      try {
        const base = slugify(drink.title) || 'cocktail';
        let slug = state.pages[stateKey]?.slug || (cloudBySlug.has(base) ? base : undefined);
        if (!slug) {
          slug = base;
          for (let n = 2; usedSlugs.has(slug); n++) slug = `${base}-${n}`;
        }
        usedSlugs.add(slug);

        const collection = 'Cocktails & Drinks';
        const draft = normalizeDraft(
          {
            title: drink.title,
            summary: drink.sourceText || '',
            servings: parseMinutes(/(?:makes|serves)\s+(\d+)/i, drink.servesText) ?? 1,
            prepMinutes: parseMinutes(/prep\s+(\d+)/i, drink.servesText) ?? 5,
            cookMinutes: 0,
            suggestedCollection: collection,
            vegetarian: true,
            nonVegetarianItems: [],
            ingredientSections: [{ name: null, items: drink.ingredients }],
            steps: drink.steps.map(text => ({
              text,
              label: '',
              startSeconds: null,
              endSeconds: null,
              timerMinutes: parseMinutes(/(\d+)\s*(?:–|-|to)?\s*\d*\s*min/i, text),
            })),
            tips: [],
            isRecipe: true,
          },
          { origin: 'name' },
          collections,
          drink.title
        );

        const recipe = buildRecipeFromDraft(
          {
            title: drink.title,
            collection,
            servings: draft.servings,
            prepMinutes: draft.prepMinutes,
            cookMinutes: draft.cookMinutes,
            ingredientsText: drink.ingredients.join('\n'),
            steps: draft.steps.map(s => ({ text: s.text, label: s.label, startSeconds: null, timerMinutes: s.timerMinutes })),
          },
          {
            origin: 'notion',
            title: drink.title,
            summary: drink.sourceText || '',
            sourceText: drink.sourceText || undefined,
            sourceUrl: drink.sourceUrl || undefined,
            tips: draft.tips,
          },
          { slug, servesText: drink.servesText || undefined }
        ) as unknown as StoredRecipe;

        const previous = cloudBySlug.get(slug);
        if (previous?.photoUrl) recipe.photoUrl = previous.photoUrl;
        if (!recipe.photoUrl) {
          try {
            recipe.photoUrl = await generateDishPhoto({
              slug,
              title: drink.title,
              collections: [collection],
              lines: drink.ingredients,
              steps: drink.steps,
            });
          } catch {
            /* photo is optional */
          }
        }
        recipe.notionId = stateKey;
        await saveRecipe(recipe);
        state.pages[stateKey] = { slug, lastEdited: drink.hash };
        (kind === 'add' ? added : updated).push(drink.title);
      } catch (e) {
        failed.push({ title: drink.title, error: e instanceof Error ? e.message : String(e) });
      }
    }

    state.lastRun = new Date().toISOString();
    await writeDoc('notion-sync', state);
  }

  const allPending = [
    ...todo.map(t => `${t.page.title} (${t.kind})`),
    ...inlineDrinkTodos.map(d => `${d.drink.title} (${d.kind})`),
  ];

  return {
    dryRun: !!opts.dryRun,
    sections: sections.map(s => SECTION_TO_COLLECTION[s.title] || s.title),
    added,
    updated,
    failed,
    pending: allPending.slice(opts.dryRun ? 0 : added.length + updated.length + failed.length),
    removedInNotion: missing,
    tookMs: Date.now() - started,
  };
}

async function backfillCloudSources(origin: string) {
  const started = Date.now();
  const [pages, cloud] = await Promise.all([searchAllPages(), readAllRecipes()]);
  const sections = await discoverSections(ROOT, pages);
  const pageByUndashedId = new Map(pages.map(p => [undash(p.id), p]));

  // Parse inline drinks once for cocktail:* cloud recipes
  const cocktailsSection = sections.find(s => /^cocktails to try$/i.test(s.title));
  const inlineBySlug = new Map<string, { sourceText: string | null; sourceUrl: string | null }>();
  if (cocktailsSection) {
    const inlineDrinks = await parseInlineDrinksPage(cocktailsSection.id);
    for (const d of inlineDrinks) {
      const baseSlug = slugify(d.title) || 'cocktail';
      inlineBySlug.set(baseSlug, { sourceText: d.sourceText, sourceUrl: d.sourceUrl });
    }
  }

  let updatedCount = 0;
  let skippedCount = 0;
  const failed: Array<{ slug: string; error: string }> = [];

  for (const r of cloud) {
    if (Date.now() - started > TIME_BUDGET_MS) break;
    try {
      let sourceText: string | null = null;
      let sourceUrl: string | null = null;

      if (r.notionId?.startsWith('cocktail:')) {
        const key = r.notionId.slice('cocktail:'.length);
        const match = inlineBySlug.get(key) || inlineBySlug.get(r.slug);
        if (match) {
          sourceText = match.sourceText;
          sourceUrl = match.sourceUrl;
        }
      } else if (r.notionId) {
        const page = pageByUndashedId.get(undash(r.notionId));
        if (page) {
          const parsed = await parseRecipePage(page.id);
          sourceText = parsed.sourceText;
          sourceUrl = parsed.sourceUrl;
        }
      }

      if (sourceText && (r.sourceText !== sourceText || (sourceUrl && r.sourceUrl !== sourceUrl))) {
        (r as any).sourceText = sourceText;
        if (sourceUrl) (r as any).sourceUrl = sourceUrl;
        if (!r.summary) r.summary = sourceText;
        await saveRecipe(r);
        updatedCount++;
      } else {
        skippedCount++;
      }
    } catch (e) {
      failed.push({ slug: r.slug, error: e instanceof Error ? e.message : String(e) });
    }
  }

  return { origin, backfillSources: true, totalCloud: cloud.length, updatedCount, skippedCount, failed, tookMs: Date.now() - started };
}

export const GET = handle(async request => {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) throw new HttpError(401, 'Unauthorized.');
  return run(request, {});
});

export const POST = handle(async request => {
  requirePasscode(request);
  const body = (await request.json().catch(() => ({}))) as {
    dryRun?: boolean;
    limit?: number;
    resync?: string[];
    backfillSources?: boolean;
  };
  if (body.backfillSources) return backfillCloudSources(new URL(request.url).origin);
  return run(request, body);
});
