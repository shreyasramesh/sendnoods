/** House-style continuous one-line dish artwork generation (shared by /api/dish-photo and Notion sync). */
import { put } from '@vercel/blob';
import { gemini, geminiImage, geminiText, HttpError, slugify } from './server.js';
import {
  buildDishPhotoPrompt,
  DISH_CHECK_MODEL,
  DISH_CHECK_SCHEMA,
  DISH_IMAGE_FALLBACK_MODELS,
  DISH_IMAGE_MODEL,
  dishCheckQuestion,
} from '../../shared/dishPhotoStyle.js';

export const IMAGE_EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/heic': 'heic' };

async function callImageModel(prompt: string): Promise<{ data: string; mimeType: string } | null> {
  const models = [DISH_IMAGE_MODEL, ...DISH_IMAGE_FALLBACK_MODELS];
  let lastErr: unknown;
  for (const model of models) {
    try {
      const img = geminiImage(
        await gemini(model, {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '1:1' } },
        })
      );
      if (img) return img;
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      // Only fall back to the next model if this model ID is unavailable / unsupported
      if (/not found|not supported|unknown model|404/i.test(msg)) continue;
      throw err;
    }
  }
  if (lastErr) throw lastErr;
  return null;
}

export async function generateDishImageBytes(recipe: {
  slug?: string;
  title: string;
  collections?: string[];
  lines?: string[];
  steps?: string[];
  customPrompt?: string;
}): Promise<{ data: string; mimeType: string }> {
  if (recipe.customPrompt) {
    const img = await callImageModel(recipe.customPrompt);
    if (!img) throw new HttpError(502, 'No image returned for customPrompt.');
    return img;
  }
  const title = recipe.title.trim();
  let note: string | undefined;
  let lastReason = '';
  const meatOk = /salmon|lox|fish|chicken|mutton|lamb|prawn|shrimp|tuna|bacon/i.test([title, ...(recipe.lines || [])].join(' '));
  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt =
      buildDishPhotoPrompt({ title, collections: recipe.collections || [], lines: recipe.lines || [], steps: recipe.steps || [] }, note, { vegetarian: !meatOk }) +
      (attempt > 1 ? ` Keep it ultra-clean, single continuous unbroken black ink line on pure white, unmistakably ${title}.` : '');
    const img = await callImageModel(prompt);
    if (!img) {
      lastReason = 'No image returned';
      continue;
    }
    try {
      const check = JSON.parse(
        geminiText(
          await gemini(DISH_CHECK_MODEL, {
            contents: [{ parts: [{ inline_data: { mime_type: img.mimeType, data: img.data } }, { text: dishCheckQuestion(title) }] }],
            generationConfig: { responseMimeType: 'application/json', responseSchema: DISH_CHECK_SCHEMA },
          })
        ) || '{}'
      ) as { showsDish?: boolean; isPastelOneLineArt?: boolean; hasBorderOrFrame?: boolean; hasText?: boolean; reason?: string };
      lastReason = check.reason || '';
      if (check.isPastelOneLineArt && !check.hasBorderOrFrame && !check.hasText && (check.showsDish || attempt === 2)) {
        return img;
      }
      note = check.hasBorderOrFrame
        ? 'Remove any outer border, card edge, paper mat, or drop shadow — background must be full-bleed solid #FFFFFF white to all four edges'
        : check.reason || 'Must be clean continuous black one-line art with 1-2 loose soft pastel splashes on full-bleed pure white, zero text';
    } catch {
      // If the verifier hits a transient error, still return the generated line-art image
      return img;
    }
  }
  throw new HttpError(502, `Couldn't make a clean line drawing (${lastReason || 'unknown reason'}).`);
}

export async function generateDishPhoto(recipe: {
  slug?: string;
  title: string;
  collections?: string[];
  lines?: string[];
  steps?: string[];
}): Promise<string> {
  const title = recipe.title.trim();
  const slug = slugify(recipe.slug || title);
  const img = await generateDishImageBytes(recipe);
  const saved = await put(`photos/${slug}.${IMAGE_EXT[img.mimeType] || 'png'}`, Buffer.from(img.data, 'base64'), {
    access: 'public',
    contentType: img.mimeType,
    addRandomSuffix: true,
  });
  return saved.url;
}
