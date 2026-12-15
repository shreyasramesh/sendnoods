import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, Mic, MicOff, Refrigerator, RefreshCw, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { PageFrame, PageHeader } from './ui';
import type { Recipe, RecipeProgress } from '../types/recipe';
import { AirbnbCategoryBar, collectionToIcon3D } from './AirbnbIcons3D';
import { AirbnbRecipeCard, AirbnbRecipeShelf } from './AirbnbRecipeShelf';
import { NeonWordplaySign } from './CategoryNeonIcons';
import { pantryMatchForRecipe, type CatalogItem } from '../lib/ingredients';
import { runAiRecipeSearch, type AiSearchResult } from '../lib/aiSearch';
import { canUseVoice, startVoiceListening, stopVoiceListening } from '../lib/voice';

interface LibraryViewProps {
  recipes: Recipe[];
  collections: string[];
  selectedCollection: string;
  onSelectCollection: (col: string) => void;
  /** Controlled search query (synced to ?q= in the URL) */
  query?: string;
  onQueryChange?: (q: string) => void;
  onSyncNotion?: () => void;
  cartSlugs?: Set<string>;
  onToggleCart?: (slug: string) => void;
  /** Recipes you added (app, video, Notion) — newest first, shown as the first shelf */
  recentlyAdded?: Recipe[];
  notionSyncing?: boolean;
  progressMap: Record<string, RecipeProgress>;
  onOpenRecipe: (slug: string) => void;
  inKitchen?: (key: string) => boolean;
  pantryCatalog?: CatalogItem[];
  kitchenQty?: Record<string, string>;
}

const AI_CRAVING_CHIPS = [
  { label: 'Cook with my pantry', query: 'Best recipes I can cook right now maximizing my current pantry', mode: 'pantry' as const },
  { label: 'Spicy & creamy', query: 'Something spicy, rich, and creamy', mode: 'craving' as const },
  { label: 'Quick 20m meal', query: 'Fast tasty meal in 20 minutes or less', mode: 'craving' as const },
  { label: 'Cozy comfort', query: 'Warm comforting meal for tonight', mode: 'craving' as const },
  { label: 'Bar / Cocktail', query: 'Fun craft cocktail or refreshing drink', mode: 'craving' as const },
];

export const LibraryView: React.FC<LibraryViewProps> = ({
  recipes,
  collections,
  selectedCollection,
  onSelectCollection,
  query: controlledQuery,
  onQueryChange,
  onSyncNotion,
  cartSlugs,
  onToggleCart,
  recentlyAdded = [],
  notionSyncing,
  onOpenRecipe,
  inKitchen,
  pantryCatalog = [],
  kitchenQty,
}) => {
  const [localQuery, setLocalQuery] = useState('');
  const query = controlledQuery ?? localQuery;
  const setQuery = (q: string) => (onQueryChange ? onQueryChange(q) : setLocalQuery(q));

  const [pantryOnlySort, setPantryOnlySort] = useState(false);
  const [aiResult, setAiResult] = useState<AiSearchResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiActiveQuery, setAiActiveQuery] = useState('');
  const [listening, setListening] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const checkInKitchen = inKitchen || (() => false);

  const bySlug = useMemo(() => {
    const m: Record<string, Recipe> = {};
    recipes.forEach(r => {
      m[r.slug] = r;
    });
    return m;
  }, [recipes]);

  const pantryScoreBySlug = useMemo(() => {
    const map: Record<string, ReturnType<typeof pantryMatchForRecipe>> = {};
    if (!inKitchen) return map;
    for (const r of recipes) {
      map[r.slug] = pantryMatchForRecipe(r, checkInKitchen);
    }
    return map;
  }, [recipes, inKitchen, checkInKitchen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      stopVoiceListening();
    };
  }, []);

  const triggerAiSearch = async (q: string, mode: 'auto' | 'pantry' | 'craving' = 'auto') => {
    const trimmed = q.trim();
    if (!trimmed && mode !== 'pantry') return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setAiLoading(true);
    setAiError('');
    setAiActiveQuery(trimmed || 'Best recipes for your pantry');
    try {
      const pool = selectedCollection === 'All' ? recipes : recipes.filter(r => r.collections.includes(selectedCollection));
      const res = await runAiRecipeSearch({
        query: trimmed,
        mode,
        recipes: pool.length ? pool : recipes,
        inKitchen: checkInKitchen,
        pantryCatalog,
        kitchenQty,
        limit: 12,
        signal: ac.signal,
      });
      if (!ac.signal.aborted) setAiResult(res);
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setAiError(e instanceof Error ? e.message : 'AI search failed.');
      }
    } finally {
      if (!ac.signal.aborted) setAiLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    void triggerAiSearch(query, 'auto');
  };

  const handleToggleVoice = () => {
    if (listening) {
      stopVoiceListening();
      setListening(false);
      return;
    }
    setListening(true);
    setAiError('');
    startVoiceListening({
      continuous: false,
      onPartial: txt => setQuery(txt),
      onFinal: txt => {
        setQuery(txt);
        void triggerAiSearch(txt, 'auto');
      },
      onError: msg => setAiError(msg),
      onEnd: () => setListening(false),
    });
  };

  const categoryItems = useMemo(
    () => [
      { id: 'All', label: 'All', kind: 'all' as const },
      ...collections.map(c => ({
        id: c,
        label: c,
        kind: collectionToIcon3D(c),
      })),
    ],
    [collections]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = recipes.filter(r => {
      if (selectedCollection !== 'All' && !r.collections.includes(selectedCollection)) return false;
      if (!q) return true;
      const terms = q.split(/\s+/).filter(Boolean);
      const hay = `${r.title} ${r.collections.join(' ')} ${r.lines.map(l => l.t).join(' ')}`.toLowerCase();
      return terms.every(t => hay.includes(t));
    });
    if (pantryOnlySort && inKitchen) {
      return [...base].sort((a, b) => {
        const pa = pantryScoreBySlug[a.slug] || { pct: 0, have: 0, total: 1 };
        const pb = pantryScoreBySlug[b.slug] || { pct: 0, have: 0, total: 1 };
        if (pb.pct !== pa.pct) return pb.pct - pa.pct;
        return pb.have - pa.have;
      });
    }
    return base;
  }, [recipes, selectedCollection, query, pantryOnlySort, inKitchen, pantryScoreBySlug]);

  const grouped = useMemo(() => {
    if (selectedCollection !== 'All' || query.trim() || pantryOnlySort) {
      return [
        {
          name: pantryOnlySort
            ? 'Best Pantry Matches'
            : selectedCollection === 'All'
              ? 'Matching Recipes'
              : selectedCollection,
          items: filtered,
        },
      ];
    }
    const map = new Map<string, Recipe[]>();
    collections.forEach(c => map.set(c, []));
    filtered.forEach(r => {
      const primary = r.collections[0] || 'Recipes to Try';
      if (!map.has(primary)) map.set(primary, []);
      map.get(primary)!.push(r);
    });
    return [...map.entries()]
      .filter(([, list]) => list.length > 0)
      .map(([name, items]) => ({ name, items }));
  }, [filtered, collections, selectedCollection, query, pantryOnlySort]);

  const showCarousels = selectedCollection === 'All' && !query.trim() && !pantryOnlySort && !aiResult && !aiLoading;
  const aiPickRecipes = useMemo(
    () =>
      (aiResult?.picks || [])
        .map(p => ({ recipe: bySlug[p.slug], why: p.why, badge: p.badge }))
        .filter((x): x is { recipe: Recipe; why: string; badge: string | undefined } => !!x.recipe),
    [aiResult, bySlug]
  );

  return (
    <PageFrame>
      <PageHeader
        title={selectedCollection === 'All' ? 'Library' : selectedCollection}
        subtitle={
          pantryOnlySort
            ? `Ranked by highest pantry usage across ${filtered.length} recipes`
            : query.trim()
              ? `${filtered.length} direct ${filtered.length === 1 ? 'match' : 'matches'} · press Enter for AI craving & pantry search`
              : selectedCollection === 'All'
                ? `${filtered.length} recipes across ${collections.length} categories`
                : `${filtered.length} ${filtered.length === 1 ? 'recipe' : 'recipes'}`
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {onSyncNotion && (
              <button
                type="button"
                onClick={onSyncNotion}
                disabled={notionSyncing}
                title="Pull new and edited recipes from your Notion cookbook"
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold disabled:cursor-wait disabled:opacity-70"
                style={{ borderColor: 'var(--hairline-strong)', background: 'var(--surface-raised)', color: 'var(--ink)' }}
              >
                <RefreshCw className={`h-4 w-4 ${notionSyncing ? 'animate-spin' : ''}`} />
                {notionSyncing ? 'Syncing…' : 'Sync Notion'}
              </button>
            )}
            {inKitchen && (
              <button
                type="button"
                onClick={() => setPantryOnlySort(v => !v)}
                aria-pressed={pantryOnlySort}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-bold transition-transform active:scale-95"
                style={{
                  borderColor: pantryOnlySort ? 'var(--herb-solid)' : 'var(--hairline-strong)',
                  background: pantryOnlySort ? 'var(--herb-solid)' : 'var(--surface-raised)',
                  color: pantryOnlySort ? 'var(--on-herb)' : 'var(--ink)',
                }}
              >
                <Refrigerator className="h-4 w-4" />
                Use my pantry
              </button>
            )}
          </div>
        }
      />

      {/* Unified AI Recipe Search Bar (cravings + pantry + voice, inspired by netflix-reco) */}
      <div
        className="space-y-2.5 rounded-2xl border p-3.5 sm:p-4"
        style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
      >
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div
            className="relative flex min-h-[44px] min-w-0 flex-1 items-center rounded-full border px-3.5"
            style={{ borderColor: 'var(--hairline-strong)', background: 'var(--surface-raised)' }}
          >
            <Sparkles className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <input
              type="search"
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                if (!e.target.value.trim()) {
                  setAiResult(null);
                  setAiError('');
                }
              }}
              placeholder="AI Search: craving, mood, or pantry items (e.g. spicy paneer under 30m)…"
              aria-label="AI search recipes"
              className="w-full border-0 bg-transparent px-2.5 py-1.5 text-[14.5px] outline-none"
              style={{ color: 'var(--ink)' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setAiResult(null);
                  setAiError('');
                }}
                aria-label="Clear search"
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
                style={{ color: 'var(--ink-3)' }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {canUseVoice() && (
              <button
                type="button"
                onClick={handleToggleVoice}
                aria-label={listening ? 'Stop voice input' : 'Voice recipe search'}
                className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 transition-transform active:scale-95"
                style={{
                  background: listening ? 'var(--accent)' : 'transparent',
                  color: listening ? '#FFFFFF' : 'var(--ink-2)',
                }}
              >
                {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={aiLoading || !query.trim()}
            className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 px-5 text-[13.5px] font-bold transition-transform active:scale-95 disabled:opacity-55 sm:w-auto"
            style={{ background: 'var(--ink)', color: 'var(--bg)' }}
          >
            {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span>AI Search</span>
          </button>
        </form>

        {/* Quick Craving & Pantry AI Chips */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {AI_CRAVING_CHIPS.map(chip => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                setQuery(chip.label);
                void triggerAiSearch(chip.query, chip.mode);
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[12px] font-semibold transition-transform active:scale-95"
              style={{
                background: chip.mode === 'pantry' ? 'var(--herb-soft)' : 'var(--surface-raised)',
                borderColor: chip.mode === 'pantry' ? 'var(--herb-border)' : 'var(--hairline-strong)',
                color: chip.mode === 'pantry' ? 'var(--herb-deep)' : 'var(--ink-2)',
              }}
            >
              {chip.mode === 'pantry' ? <Refrigerator className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inline AI Search Results Panel (netflix-reco style overview + picks + follow-ups) */}
      {(aiLoading || aiResult || aiError) && (
        <section
          className="space-y-4 rounded-[22px] border p-4 sm:p-5"
          style={{ background: 'var(--surface)', borderColor: 'var(--hairline-strong)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full"
                style={{ background: 'var(--accent)', color: '#FFFFFF' }}
              >
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <h2 className="m-0 truncate text-[16px] font-extrabold tracking-[-0.02em] sm:text-[18px]" style={{ color: 'var(--ink)' }}>
                AI picks for “{aiActiveQuery}”
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              {!aiLoading && (
                <button
                  type="button"
                  onClick={() => void triggerAiSearch(aiActiveQuery, 'auto')}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-[12px] font-semibold"
                  style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAiResult(null);
                  setAiError('');
                  setAiActiveQuery('');
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-[12px] font-semibold"
                style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
              >
                <X className="h-3.5 w-3.5" />
                Clear AI
              </button>
            </div>
          </div>

          {aiLoading ? (
            <div className="flex items-center gap-2.5 rounded-xl border p-4 text-[13.5px] font-medium" style={{ borderColor: 'var(--hairline)', background: 'var(--surface-muted)', color: 'var(--ink-2)' }}>
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--accent)' }} />
              <span>Scanning all {recipes.length} recipes against your craving &amp; pantry…</span>
            </div>
          ) : aiError ? (
            <div className="rounded-xl border p-3.5 text-[13.5px] font-medium" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
              {aiError}
            </div>
          ) : aiResult ? (
            <>
              <div
                className="space-y-2.5 rounded-xl border p-3.5"
                style={{ borderColor: 'var(--hairline)', background: 'var(--surface-muted)' }}
              >
                <p className="m-0 text-[14px] leading-relaxed font-medium" style={{ color: 'var(--ink)' }}>
                  {aiResult.summary}
                </p>
                {aiResult.followUps.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {aiResult.followUps.map(f => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => {
                          setQuery(f);
                          void triggerAiSearch(f, 'auto');
                        }}
                        className="cursor-pointer rounded-full border px-3 py-1 text-[12px] font-semibold transition-transform active:scale-95"
                        style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
                      >
                        Try: {f}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {aiPickRecipes.length > 0 && (
                <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
                  {aiPickRecipes.map(({ recipe, why, badge }) => {
                    const pm = pantryScoreBySlug[recipe.slug];
                    return (
                      <div key={recipe.slug} className="space-y-1.5">
                        <AirbnbRecipeCard
                          recipe={recipe}
                          onOpen={() => onOpenRecipe(recipe.slug)}
                          inCart={cartSlugs?.has(recipe.slug)}
                          onToggleCart={onToggleCart ? () => onToggleCart(recipe.slug) : undefined}
                        />
                        <div className="space-y-1 px-0.5">
                          <div className="flex flex-wrap items-center gap-1">
                            {badge && (
                              <span
                                className="rounded-full px-2 py-px text-[10.5px] font-bold"
                                style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                              >
                                {badge}
                              </span>
                            )}
                            {pm && pm.total > 0 && (
                              <span
                                className="font-mono-num rounded-full px-2 py-px text-[10.5px] font-bold"
                                style={{
                                  background: pm.pct >= 70 ? 'var(--herb-soft)' : 'var(--surface-muted)',
                                  color: pm.pct >= 70 ? 'var(--herb-deep)' : 'var(--ink-3)',
                                }}
                              >
                                {pm.have}/{pm.total} in pantry
                              </span>
                            )}
                          </div>
                          <p className="m-0 text-[12px] leading-snug" style={{ color: 'var(--ink-2)' }}>
                            {why}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : null}
        </section>
      )}

      {/* Airbnb 2025 3D Animated Category Icon Strip */}
      <AirbnbCategoryBar
        items={categoryItems}
        activeId={selectedCollection}
        onSelect={onSelectCollection}
        variant="strip"
      />

      {/* Shelves (All) or Grid (Filtered / Single Collection / Pantry Match Sort) */}
      {filtered.length === 0 && !aiResult && !aiLoading ? (
        <div
          className="flex flex-col items-center gap-3 rounded-2xl border p-12 text-center"
          style={{ borderColor: 'var(--hairline)', background: 'var(--surface-raised)' }}
        >
          <NeonWordplaySign
            size="lg"
            top={
              query.trim()
                ? { text: 'no', style: 'script', color: 'pink', tilt: '-rotate-6' }
                : { text: 'shelf', style: 'script', color: 'amber', tilt: '-rotate-3' }
            }
            bottom={
              query.trim()
                ? { text: 'NOODS FOUND', style: 'block', color: 'cyan' }
                : { text: 'EMPTY', style: 'block', color: 'pink' }
            }
          />
          <p className="m-0 text-[15px] font-bold" style={{ color: 'var(--ink)' }}>
            {query.trim() ? `No direct match for “${query.trim()}”` : 'Nothing in this category yet'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {query.trim() && (
              <button
                type="button"
                onClick={() => void triggerAiSearch(query, 'auto')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-4 py-2 text-[13px] font-bold"
                style={{ background: 'var(--ink)', color: 'var(--bg)' }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI Search instead
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onSelectCollection('All');
              }}
              className="cursor-pointer rounded-full border px-4 py-2 text-[13px] font-semibold"
              style={{ borderColor: 'var(--hairline-strong)', background: 'var(--surface)', color: 'var(--ink)' }}
            >
              Show all recipes
            </button>
          </div>
        </div>
      ) : showCarousels ? (
        <div className="space-y-9">
          {recentlyAdded.length > 0 && (
            <AirbnbRecipeShelf
              title="Recently added"
              items={recentlyAdded.map(r => ({ key: r.slug, recipe: r }))}
              onOpenRecipe={onOpenRecipe}
              cartSlugs={cartSlugs}
              onToggleCart={onToggleCart}
            />
          )}
          {grouped.map(g => (
            <AirbnbRecipeShelf
              key={g.name}
              title={g.name}
              items={g.items.map(r => ({ key: r.slug, recipe: r }))}
              onOpenRecipe={onOpenRecipe}
              onSeeAll={() => onSelectCollection(g.name)}
              cartSlugs={cartSlugs}
              onToggleCart={onToggleCart}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-7">
          {grouped.map(g => (
            <section key={g.name} className="space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="m-0 text-[20px] font-extrabold tracking-[-0.02em]" style={{ color: 'var(--ink)' }}>
                  {g.name}
                </h2>
                <span className="font-mono-num text-[12px]" style={{ color: 'var(--ink-3)' }}>
                  {g.items.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {g.items.map((r, i) => {
                  const pm = pantryScoreBySlug[r.slug];
                  return (
                    <motion.div
                      key={r.slug}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: Math.min(i, 12) * 0.02, ease: [0.23, 1, 0.32, 1] }}
                      className="space-y-1"
                    >
                      <AirbnbRecipeCard
                        recipe={r}
                        onOpen={() => onOpenRecipe(r.slug)}
                        inCart={cartSlugs?.has(r.slug)}
                        onToggleCart={onToggleCart ? () => onToggleCart(r.slug) : undefined}
                      />
                      {pantryOnlySort && pm && pm.total > 0 && (
                        <div className="flex items-center justify-between gap-1 px-0.5 text-[11px] font-semibold">
                          <span style={{ color: pm.pct >= 70 ? 'var(--herb-deep)' : 'var(--ink-2)' }}>
                            {pm.have}/{pm.total} in pantry
                          </span>
                          <span style={{ color: 'var(--ink-3)' }}>
                            {pm.missing.length === 0 ? 'Ready!' : `${pm.missing.length} missing`}
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </PageFrame>
  );
};
