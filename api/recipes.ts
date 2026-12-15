/**
 * Cloud storage for recipes added in the app or synced from Notion (Vercel Blob, store "yesschef-recipes").
 *
 *   GET    /api/recipes                    → { recipes: Recipe[], titleOverrides: Record<string, string> }  (public)
 *   POST   /api/recipes  { recipe }        → { recipe }                                                      (passcode)
 *   PATCH  /api/recipes  { slug, title }   → { slug, title, notionUpdated }                                  (persist title edit)
 *   DELETE /api/recipes?slug=…             → { deleted: slug }                                               (passcode)
 */
import { handle, HttpError, requirePasscode } from './_lib/server.js';
import { deleteRecipe, readAllRecipes, readDoc, saveRecipe, writeDoc, type StoredRecipe } from './_lib/store.js';

export const maxDuration = 60;

interface SyncStateDoc {
  initialized?: boolean;
  lastRun?: string;
  pages?: Record<string, { slug: string; lastEdited: string; builtIn?: boolean }>;
}

async function renameNotionPageTitle(pageId: string, title: string): Promise<string | null> {
  const token = process.env.NOTION_TOKEN;
  if (!token) return null;
  const dashed = pageId.includes('-')
    ? pageId
    : pageId.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  try {
    const r = await fetch(`https://api.notion.com/v1/pages/${dashed}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: { title: [{ type: 'text', text: { content: title } }] },
        },
      }),
    });
    if (!r.ok) return null;
    const data = (await r.json().catch(() => ({}))) as { last_edited_time?: string };
    return data.last_edited_time || null;
  } catch {
    return null;
  }
}

export const GET = handle(async () => {
  const [recipes, titleOverrides] = await Promise.all([
    readAllRecipes(),
    readDoc<Record<string, string>>('recipe-titles'),
  ]);
  return new Response(
    JSON.stringify({
      recipes,
      titleOverrides: titleOverrides && typeof titleOverrides === 'object' ? titleOverrides : {},
    }),
    {
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    }
  );
});

export const POST = handle(async request => {
  requirePasscode(request);
  const { recipe } = (await request.json()) as { recipe?: StoredRecipe };
  if (!recipe) throw new HttpError(400, 'Missing recipe.');
  return { recipe: await saveRecipe(recipe) };
});

export const PATCH = handle(async request => {
  const body = (await request.json().catch(() => ({}))) as { slug?: string; title?: string };
  const slug = String(body.slug || '').trim();
  const title = String(body.title || '').replace(/\s+/g, ' ').trim();
  if (!slug) throw new HttpError(400, 'Missing recipe slug.');
  if (!title || title.length > 120) throw new HttpError(400, 'Recipe title must be between 1 and 120 characters.');

  // 1. Persist canonical title override in Vercel Blob (works for both built-in and cloud recipes)
  const existingOverrides = (await readDoc<Record<string, string>>('recipe-titles')) || {};
  const nextOverrides = { ...existingOverrides, [slug]: title };
  await writeDoc('recipe-titles', nextOverrides);

  // 2. If this recipe also has a cloud Blob document, update its title there too
  const allCloud = await readAllRecipes();
  const cloudRec = allCloud.find(r => r.slug === slug);
  if (cloudRec && cloudRec.title !== title) {
    await saveRecipe({ ...cloudRec, title });
  }

  // 3. Best-effort sync of the renamed title to Notion if linked
  let notionUpdated = false;
  const syncState = await readDoc<SyncStateDoc>('notion-sync');
  if (syncState?.pages) {
    const match = Object.entries(syncState.pages).find(
      ([id, info]) => !id.startsWith('cocktail:') && info?.slug === slug
    );
    if (match) {
      const [pageId, info] = match;
      const newEdited = await renameNotionPageTitle(pageId, title);
      if (newEdited) {
        syncState.pages[pageId] = { ...info, lastEdited: newEdited };
        await writeDoc('notion-sync', syncState);
        notionUpdated = true;
      }
    }
  }

  return { slug, title, notionUpdated };
});

export const DELETE = handle(async request => {
  requirePasscode(request);
  const slug = new URL(request.url).searchParams.get('slug');
  if (!slug) throw new HttpError(400, 'Missing slug.');
  await deleteRecipe(slug);
  return { deleted: slug };
});
