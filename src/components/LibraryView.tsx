import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Refrigerator, RefreshCw, Search, X } from 'lucide-react';
import { PageFrame, PageHeader } from './ui';
import type { Recipe, RecipeProgress } from '../types/recipe';
import { AirbnbCategoryBar, collectionToIcon3D } from './AirbnbIcons3D';
import { AirbnbRecipeCard, AirbnbRecipeShelf } from './AirbnbRecipeShelf';
import { NeonWordplaySign } from './CategoryNeonIcons';
import { pantryMatchForRecipe } from '../lib/ingredients';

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
  onReadRecipe: (slug: string) => void;
  inKitchen?: (key: string) => boolean;
}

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
  onReadRecipe,
  inKitchen,
}) => {
  const [localQuery, setLocalQuery] = useState('');
  const query = controlledQuery ?? localQuery;
  const setQuery = (q: string) => (onQueryChange ? onQueryChange(q) : setLocalQuery(q));

  const [pantryOnlySort, setPantryOnlySort] = useState(false);

  const checkInKitchen = inKitchen || (() => false);

  const pantryScoreBySlug = useMemo(() => {
    const map: Record<string, ReturnType<typeof pantryMatchForRecipe>> = {};
    if (!inKitchen) return map;
    for (const r of recipes) {
      map[r.slug] = pantryMatchForRecipe(r, checkInKitchen);
    }
    return map;
  }, [recipes, inKitchen, checkInKitchen]);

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

  const showCarousels = selectedCollection === 'All' && !query.trim() && !pantryOnlySort;

  return (
    <PageFrame>
      <PageHeader
        title={selectedCollection === 'All' ? 'Recipe cards' : selectedCollection}
        subtitle={
          pantryOnlySort
            ? `Ranked by highest pantry usage across ${filtered.length} recipes`
            : query.trim()
              ? `${filtered.length} ${filtered.length === 1 ? 'match' : 'matches'}`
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

      {/* Instant Recipe & Ingredient Search */}
      <div
        className="relative flex min-h-[44px] items-center rounded-full border px-4"
        style={{ borderColor: 'var(--hairline-strong)', background: 'var(--surface-raised)' }}
      >
        <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--ink-3)' }} />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search recipes, ingredients, or categories…"
          aria-label="Search recipes"
          className="w-full border-0 bg-transparent px-2.5 py-2 text-[14.5px] outline-none"
          style={{ color: 'var(--ink)' }}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
            style={{ color: 'var(--ink-3)' }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Airbnb 2025 3D Animated Category Icon Strip */}
      <AirbnbCategoryBar
        items={categoryItems}
        activeId={selectedCollection}
        onSelect={onSelectCollection}
        variant="strip"
      />

      {/* Shelves (All) or Grid (Filtered / Single Collection / Pantry Match Sort) */}
      {filtered.length === 0 ? (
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
            {query.trim() ? `No recipes matching “${query.trim()}”` : 'Nothing in this category yet'}
          </p>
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
      ) : showCarousels ? (
        <div className="space-y-9">
          {recentlyAdded.length > 0 && (
            <AirbnbRecipeShelf
              title="Recently added"
              items={recentlyAdded.map(r => ({ key: r.slug, recipe: r }))}
              onOpenRecipe={onOpenRecipe}
              onReadRecipe={onReadRecipe}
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
              onReadRecipe={onReadRecipe}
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
                        compactWidth={false}
                        recipe={r}
                        onOpen={() => onOpenRecipe(r.slug)}
                        onRead={() => onReadRecipe(r.slug)}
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
