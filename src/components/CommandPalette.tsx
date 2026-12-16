import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import type { Recipe } from '../types/recipe';
import { DishImage } from './DishImage';
import { pantryMatchForRecipe } from '../lib/ingredients';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  recipes: Recipe[];
  onSelect: (slug: string) => void;
  inKitchen?: (key: string) => boolean;
}

const SearchThumb: React.FC<{ recipe: Recipe }> = ({ recipe }) => (
  <span
    className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-[10px]"
    style={{ background: 'var(--surface-muted)' }}
  >
    <DishImage recipe={recipe} alt="" />
  </span>
);

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  recipes,
  onSelect,
  inKitchen,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const checkInKitchen = inKitchen || (() => false);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recipes.slice(0, 14);
    const terms = q.split(/\s+/).filter(Boolean);
    const scored: Array<{ recipe: Recipe; rank: number }> = [];
    for (const r of recipes) {
      const titleLower = r.title.toLowerCase();
      const colsLower = r.collections.join(' ').toLowerCase();
      const ingLower = r.lines.map(l => l.t).join(' ').toLowerCase();
      const hay = `${titleLower} ${colsLower} ${ingLower}`;
      if (!terms.every(t => hay.includes(t))) continue;
      let rank = 3;
      if (titleLower.startsWith(q)) rank = 0;
      else if (terms.every(t => titleLower.includes(t))) rank = 1;
      else if (terms.every(t => colsLower.includes(t))) rank = 2;
      scored.push({ recipe: r, rank });
    }
    scored.sort((a, b) => a.rank - b.rank || a.recipe.title.localeCompare(b.recipe.title));
    return scored.slice(0, 24).map(x => x.recipe);
  }, [recipes, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx(i => Math.min(Math.max(0, matches.length - 1), i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx(i => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, matches.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pick = matches[selectedIdx] || matches[0];
    if (!pick) return;
    onSelect(pick.slug);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={e => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-[7vh] sm:px-4 sm:pt-[10vh]"
          style={{ background: 'var(--backdrop)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Search Recipes"
            className="flex max-h-[82dvh] w-full max-w-[600px] flex-col overflow-hidden rounded-2xl border"
            style={{
              background: 'var(--surface-raised)',
              borderColor: 'var(--hairline-strong)',
              color: 'var(--ink)',
              boxShadow: 'inset 0 1px 0 var(--specular), var(--shadow-card)',
            }}
          >
            {/* Search Input Header */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2.5 border-b px-4 py-3.5"
              style={{ borderColor: 'var(--hairline)' }}
            >
              <Search className="h-[18px] w-[18px] shrink-0" style={{ color: 'var(--ink-3)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search recipes, ingredients, or categories…"
                className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] outline-none"
                style={{ color: 'var(--ink)' }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
                  style={{ color: 'var(--ink-3)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>

            {/* Scrollable Results Area */}
            <div className="flex-1 overflow-y-auto p-2.5">
              {matches.length === 0 ? (
                <div className="p-8 text-center text-[14px] font-medium" style={{ color: 'var(--ink-2)' }}>
                  No recipes matching “{query}”
                </div>
              ) : (
                <div className="space-y-1">
                  {matches.map((recipe, idx) => {
                    const col = recipe.collections[0] || 'Cookbook';
                    const active = idx === selectedIdx;
                    const pm = inKitchen ? pantryMatchForRecipe(recipe, checkInKitchen) : null;
                    return (
                      <button
                        key={recipe.slug}
                        type="button"
                        onMouseEnter={() => setSelectedIdx(idx)}
                        onClick={() => {
                          onSelect(recipe.slug);
                          onClose();
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-0 px-2.5 py-2 text-left transition-colors"
                        style={{
                          background: active ? 'var(--bg-subtle)' : 'transparent',
                          color: 'var(--ink)',
                        }}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <SearchThumb recipe={recipe} />
                          <span className="min-w-0">
                            <span className="block truncate text-[14px] font-bold">{recipe.title}</span>
                            <span className="block truncate text-[12px]" style={{ color: 'var(--ink-3)' }}>
                              {col}
                            </span>
                          </span>
                        </span>

                        {pm && pm.total > 0 && (
                          <span
                            className="font-mono-num shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                            style={{
                              background: pm.pct >= 70 ? 'var(--herb-soft)' : 'var(--surface-muted)',
                              color: pm.pct >= 70 ? 'var(--herb-deep)' : 'var(--ink-3)',
                            }}
                          >
                            {pm.have}/{pm.total} pantry
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              className="flex items-center justify-between gap-3 border-t px-4 py-2 text-[11.5px]"
              style={{ borderColor: 'var(--hairline)', color: 'var(--ink-3)' }}
            >
              <span className="flex items-center gap-1.5">
                <Search className="h-3 w-3" />
                {recipes.length} recipes
              </span>
              <span className="hidden items-center gap-3 sm:flex">
                <span>↵ Open</span>
                <span>Esc to close</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
