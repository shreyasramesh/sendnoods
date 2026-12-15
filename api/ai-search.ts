import { gemini, geminiText, handle, HttpError } from './_lib/server.js';

const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';

interface CompactRecipe {
  slug: string;
  title: string;
  col: string;
  mins: number;
  ing: string[];
  have?: number;
  total?: number;
}

interface SearchRequest {
  query?: string;
  mode?: 'auto' | 'pantry' | 'craving';
  pantry?: Array<{ name: string; qty?: string }>;
  catalog?: CompactRecipe[];
  limit?: number;
}

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    summary: {
      type: 'STRING',
      description: 'One crisp, helpful sentence summarizing the picks for this craving or pantry.',
    },
    picks: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          slug: { type: 'STRING', description: 'Exact slug from the provided catalog.' },
          why: {
            type: 'STRING',
            description: 'Short, appetizing 6-14 word reason why this dish matches the craving and/or pantry.',
          },
          badge: {
            type: 'STRING',
            description: 'Optional 2-3 word tag like "High pantry match", "20m fix", "Creamy & spicy", "Bar pick".',
          },
        },
        required: ['slug', 'why'],
      },
    },
    followUps: {
      type: 'ARRAY',
      items: { type: 'STRING' },
      description: '3 to 4 short clickable follow-up search refinements (3-6 words each).',
    },
  },
  required: ['summary', 'picks', 'followUps'],
};

export const POST = handle(async (request: Request) => {
  const body = (await request.json().catch(() => ({}))) as SearchRequest;
  const query = (body.query || '').trim();
  const mode = body.mode || 'auto';
  const catalog = Array.isArray(body.catalog) ? body.catalog : [];
  const pantry = Array.isArray(body.pantry) ? body.pantry : [];
  const limit = Math.min(18, Math.max(4, Number(body.limit) || 12));

  if (!query && mode !== 'pantry') {
    throw new HttpError(400, 'Please enter a craving, ingredient, or query.');
  }
  if (!catalog.length) {
    throw new HttpError(400, 'Recipe catalog is empty.');
  }

  const validSlugs = new Set(catalog.map(c => c.slug));
  const pantryText = pantry.length
    ? pantry
        .slice(0, 140)
        .map(p => (p.qty ? `${p.name} (${p.qty})` : p.name))
        .join(', ')
    : '(none specified)';

  // Compact tabular encoding keeps all 271 recipes fast & token-light
  const catalogLines = catalog
    .map(r => {
      const matchStr = typeof r.have === 'number' && typeof r.total === 'number' ? ` [pantry ${r.have}/${r.total}]` : '';
      return `${r.slug} | ${r.title} | ${r.col} | ${r.mins}m${matchStr} | ${r.ing.slice(0, 12).join(', ')}`;
    })
    .join('\n');

  const systemPrompt = [
    'You are the Send Noods smart culinary search engine for a personal cookbook of ~271 recipes (Indian, Asian, Italian, Mexican, Brunch, Desserts, Craft Cocktails).',
    'Your job: rank the best matching recipes from the provided catalog for the user’s craving, mood, time constraint, or pantry ingredients.',
    'STRICT RULES:',
    '- ONLY return slugs that appear verbatim in the provided CATALOG.',
    '- Understand synonyms & culinary concepts (e.g. eggplant = brinjal/baingan, cilantro = coriander/dhania, yogurt = curd/dahi, bell pepper = capsicum, "comforting" -> creamy curries/pastas/soups, "fresh/light" -> salads/chaats/bowls, "drinks/thirsty" -> Cocktails & Drinks).',
    '- When the user asks to use their pantry (or mode is "pantry"), strongly prioritize recipes with high [pantry have/total] coverage and mention key pantry ingredients they already have.',
    '- When the user asks for a craving, mood, cuisine, or time limit, prioritize flavor/vibe/time fit first, using pantry match as a tie-breaker.',
    '- Never include cocktails unless the user asks for drinks/cocktails/mocktails/bar/refreshing drink/coffee/chai.',
    `- Return up to ${limit} diverse, genuinely great picks, best first.`,
    '- Keep summary to 1 short punchy sentence (no preamble, no "Sure!" or "Here are...").',
    '- Return 3-4 helpful clickable followUp chips (e.g. "Under 25 min", "Maximize my pantry", "Extra spicy", "Make it a cocktail").',
  ].join('\n');

  const userPrompt = [
    `MODE: ${mode}`,
    `USER REQUEST: ${query || 'Pick the best meals I can cook right now using as much of my current pantry as possible.'}`,
    `CURRENT PANTRY ON HAND: ${pantryText}`,
    '',
    'CATALOG (slug | title | category | time | pantry match | key ingredients):',
    catalogLines,
  ].join('\n');

  const raw = await gemini(MODEL, {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    generationConfig: {
      temperature: 0.25,
      thinkingConfig: { thinkingBudget: 0 },
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
    },
  });

  const text = geminiText(raw);
  const parsed = JSON.parse(text) as {
    summary?: string;
    picks?: Array<{ slug: string; why: string; badge?: string }>;
    followUps?: string[];
  };

  const seen = new Set<string>();
  const picks = (parsed.picks || [])
    .filter(p => p && typeof p.slug === 'string' && validSlugs.has(p.slug) && !seen.has(p.slug) && (seen.add(p.slug), true))
    .slice(0, limit);

  return {
    summary: parsed.summary || '',
    picks,
    followUps: (parsed.followUps || []).slice(0, 4),
  };
});
