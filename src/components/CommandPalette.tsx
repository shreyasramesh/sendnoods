import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, Mic, MicOff, Refrigerator, Search, Sparkles, X } from 'lucide-react';
import type { Recipe } from '../types/recipe';
import { getDishImage } from '../lib/dishPhotos';
import { pantryMatchForRecipe, type CatalogItem } from '../lib/ingredients';
import { looksLikeAiQuery, runAiRecipeSearch, type AiSearchResult } from '../lib/aiSearch';
import { canUseVoice, startVoiceListening, stopVoiceListening } from '../lib/voice';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  recipes: Recipe[];
  onSelect: (slug: string) => void;
  inKitchen?: (key: string) => boolean;
  pantryCatalog?: CatalogItem[];
  kitchenQty?: Record<string, string>;
}

const QUICK_PROMPTS = [
  { label: 'Use my pantry', query: 'Best dishes I can cook right now using as much of my current pantry as possible', mode: 'pantry' as const },
  { label: 'Spicy & creamy dinner', query: 'Something spicy and creamy for dinner', mode: 'craving' as const },
  { label: 'Quick under 25m', query: 'Fast weeknight meal ready in under 25 minutes', mode: 'craving' as const },
  { label: 'Cozy comfort food', query: 'Warm cozy comfort food', mode: 'craving' as const },
  { label: 'Refreshing cocktail', query: 'Crisp refreshing cocktail or drink', mode: 'craving' as const },
];

const SearchThumb: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
  const img = getDishImage(recipe);
  return (
    <span
      className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-[10px] border"
      style={{ borderColor: 'var(--hairline)', background: 'var(--bg-subtle)' }}
    >
      <img
        src={img.src}
        alt=""
        width={44}
        height={44}
        loading="lazy"
        decoding="async"
        onError={e => {
          if (img.fallback && e.currentTarget.src !== new URL(img.fallback, window.location.origin).href) {
            e.currentTarget.src = img.fallback;
            e.currentTarget.style.transform = '';
            e.currentTarget.style.objectPosition = '';
          }
        }}
        className="h-full w-full object-cover"
        style={
          img.crop
            ? {
                objectPosition: `${img.crop.x}% ${img.crop.y}%`,
                transform: img.crop.z !== 1 ? `scale(${img.crop.z})` : undefined,
              }
            : undefined
        }
      />
    </span>
  );
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  recipes,
  onSelect,
  inKitchen,
  pantryCatalog = [],
  kitchenQty,
}) => {
  const [query, setQuery] = useState('');
  const [aiResult, setAiResult] = useState<AiSearchResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiQueryLabel, setAiQueryLabel] = useState('');
  const [listening, setListening] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const skipNextAutoSearchRef = useRef(false);

  const bySlug = useMemo(() => {
    const m: Record<string, Recipe> = {};
    recipes.forEach(r => {
      m[r.slug] = r;
    });
    return m;
  }, [recipes]);

  const checkInKitchen = inKitchen || (() => false);

  useEffect(() => {
    if (!open) {
      stopVoiceListening();
      setListening(false);
      return;
    }
    setTimeout(() => inputRef.current?.focus(), 30);
  }, [open]);

  const triggerAiSearch = async (q: string, mode: 'auto' | 'pantry' | 'craving' = 'auto') => {
    const trimmed = q.trim();
    if (!trimmed && mode !== 'pantry') return;
    if (autoTimerRef.current) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setAiLoading(true);
    setAiError('');
    setAiQueryLabel(trimmed || 'Best matches for your pantry');
    try {
      const res = await runAiRecipeSearch({
        query: trimmed,
        mode,
        recipes,
        inKitchen: checkInKitchen,
        pantryCatalog,
        kitchenQty,
        limit: 10,
        signal: ac.signal,
      });
      if (!ac.signal.aborted) {
        setAiResult(res);
        setSelectedIdx(0);
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setAiError(e instanceof Error ? e.message : 'AI search failed.');
      }
    } finally {
      if (!ac.signal.aborted) setAiLoading(false);
    }
  };

  // Auto-trigger AI search smoothly after short pause when user types a natural craving/pantry query
  useEffect(() => {
    if (!open) return;
    if (skipNextAutoSearchRef.current) {
      skipNextAutoSearchRef.current = false;
      return;
    }
    const trimmed = query.trim();
    if (!trimmed) {
      setAiResult(null);
      setAiError('');
      setAiLoading(false);
      return;
    }
    if (!looksLikeAiQuery(trimmed)) return;
    autoTimerRef.current = window.setTimeout(() => {
      autoTimerRef.current = null;
      void triggerAiSearch(trimmed, 'auto');
    }, 550);
    return () => {
      if (autoTimerRef.current) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, [query, open]);

  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recipes.slice(0, 12);
    const terms = q.split(/\s+/).filter(Boolean);
    return recipes
      .filter(r => {
        const hay = `${r.title} ${r.collections.join(' ')} ${r.lines.map(l => l.t).join(' ')}`.toLowerCase();
        return terms.every(t => hay.includes(t));
      })
      .slice(0, 20);
  }, [recipes, query]);

  const visibleRows = useMemo(() => {
    const aiRows = (aiResult?.picks || [])
      .map(p => ({ recipe: bySlug[p.slug], why: p.why, badge: p.badge, isAi: true }))
      .filter((x): x is { recipe: Recipe; why: string; badge: string | undefined; isAi: boolean } => !!x.recipe);
    const aiSlugs = new Set(aiRows.map(x => x.recipe.slug));
    const localRows = localMatches
      .filter(r => !aiSlugs.has(r.slug))
      .map(recipe => ({ recipe, why: '', badge: undefined, isAi: false }));
    return [...aiRows, ...localRows];
  }, [aiResult, bySlug, localMatches]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, aiResult]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx(i => Math.min(Math.max(0, visibleRows.length - 1), i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx(i => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, visibleRows.length]);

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
        skipNextAutoSearchRef.current = true;
        setQuery(txt);
        void triggerAiSearch(txt, 'auto');
      },
      onError: msg => setAiError(msg),
      onEnd: () => setListening(false),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    // If AI results are already loaded for this exact query, Enter opens the selected pick;
    // otherwise Enter runs AI Search!
    if (aiResult && aiQueryLabel.toLowerCase() === trimmed.toLowerCase() && visibleRows[selectedIdx]) {
      onSelect(visibleRows[selectedIdx].recipe.slug);
      onClose();
      return;
    }
    void triggerAiSearch(trimmed, 'auto');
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
            aria-label="AI Recipe Search"
            className="flex max-h-[82dvh] w-full max-w-[620px] flex-col overflow-hidden rounded-2xl border"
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
              className="flex items-center gap-2 border-b px-4 py-3.5"
              style={{ borderColor: 'var(--hairline)' }}
            >
              <Sparkles className="h-[18px] w-[18px] shrink-0" style={{ color: 'var(--accent)' }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by craving, ingredients, or pantry… (e.g. spicy paneer)"
                className="min-w-0 flex-1 border-0 bg-transparent text-[15.5px] outline-none"
                style={{ color: 'var(--ink)' }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setAiResult(null);
                    setAiError('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
                  style={{ color: 'var(--ink-3)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              {canUseVoice() && (
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  aria-label={listening ? 'Stop voice search' : 'Voice search'}
                  title={listening ? 'Stop listening' : 'Speak your craving or ingredients'}
                  className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border transition-transform active:scale-95"
                  style={{
                    background: listening ? 'var(--accent)' : 'var(--surface)',
                    borderColor: listening ? 'var(--accent)' : 'var(--hairline-strong)',
                    color: listening ? '#FFFFFF' : 'var(--ink-2)',
                  }}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}
              <button
                type="submit"
                disabled={aiLoading || !query.trim()}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border-0 px-3 text-[12px] font-bold transition-transform active:scale-95 disabled:opacity-45"
                style={{ background: 'var(--ink)', color: 'var(--bg)' }}
              >
                {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                <span>Ask AI</span>
              </button>
            </form>

            {/* Quick Pantry & Craving Chips */}
            <div
              className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b px-4 py-2.5"
              style={{ borderColor: 'var(--hairline)', background: 'var(--surface-muted)' }}
            >
              {QUICK_PROMPTS.map(chip => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    skipNextAutoSearchRef.current = true;
                    setQuery(chip.label);
                    void triggerAiSearch(chip.query, chip.mode);
                  }}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-semibold transition-transform active:scale-95"
                  style={{
                    background: chip.mode === 'pantry' ? 'var(--herb-soft)' : 'var(--surface-raised)',
                    borderColor: chip.mode === 'pantry' ? 'var(--herb-border)' : 'var(--hairline-strong)',
                    color: chip.mode === 'pantry' ? 'var(--herb-deep)' : 'var(--ink-2)',
                  }}
                >
                  {chip.mode === 'pantry' && <Refrigerator className="h-3 w-3" />}
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>

            {/* Scrollable Results Area */}
            <div className="flex-1 overflow-y-auto p-2.5">
              {/* AI Summary / Loading / Error Banner */}
              {(aiLoading || aiResult || aiError) && (
                <div
                  className="mb-2.5 rounded-xl border p-3"
                  style={{
                    background: 'var(--surface)',
                    borderColor: aiError ? 'var(--accent)' : 'var(--hairline-strong)',
                  }}
                >
                  {aiLoading ? (
                    <div className="flex items-center gap-2 text-[13px] font-medium" style={{ color: 'var(--ink-2)' }}>
                      <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--accent)' }} />
                      <span>Matching your craving &amp; pantry across {recipes.length} recipes…</span>
                    </div>
                  ) : aiError ? (
                    <div className="text-[13px] font-medium" style={{ color: 'var(--accent)' }}>
                      {aiError}
                    </div>
                  ) : aiResult ? (
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                        <p className="m-0 text-[13.5px] leading-snug font-medium" style={{ color: 'var(--ink)' }}>
                          {aiResult.summary}
                        </p>
                      </div>
                      {aiResult.followUps.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {aiResult.followUps.map(f => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => {
                                skipNextAutoSearchRef.current = true;
                                setQuery(f);
                                void triggerAiSearch(f, 'auto');
                              }}
                              className="cursor-pointer rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold transition-colors hover:opacity-85"
                              style={{
                                background: 'var(--surface-muted)',
                                borderColor: 'var(--hairline-strong)',
                                color: 'var(--ink-2)',
                              }}
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              )}

              {visibleRows.length === 0 && !aiLoading ? (
                <div className="space-y-2 p-8 text-center">
                  <div className="text-[14px] font-semibold" style={{ color: 'var(--ink-2)' }}>
                    No direct title match for “{query}”
                  </div>
                  <button
                    type="button"
                    onClick={() => void triggerAiSearch(query, 'auto')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-4 py-2 text-[13px] font-bold"
                    style={{ background: 'var(--ink)', color: 'var(--bg)' }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Ask AI to match this craving
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  {visibleRows.map((row, idx) => {
                    const col = row.recipe.collections[0] || 'Cookbook';
                    const active = idx === selectedIdx;
                    const pm = inKitchen ? pantryMatchForRecipe(row.recipe, checkInKitchen) : null;
                    return (
                      <button
                        key={row.recipe.slug}
                        type="button"
                        onMouseEnter={() => setSelectedIdx(idx)}
                        onClick={() => {
                          onSelect(row.recipe.slug);
                          onClose();
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-0 px-2.5 py-2 text-left transition-colors"
                        style={{
                          background: active ? 'var(--bg-subtle)' : 'transparent',
                          color: 'var(--ink)',
                        }}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <SearchThumb recipe={row.recipe} />
                          <span className="min-w-0">
                            <span className="flex items-center gap-1.5">
                              <span className="truncate text-[14px] font-bold">{row.recipe.title}</span>
                              {row.badge && (
                                <span
                                  className="shrink-0 rounded-full px-1.5 py-px text-[10px] font-bold"
                                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                                >
                                  {row.badge}
                                </span>
                              )}
                            </span>
                            {row.why ? (
                              <span className="block truncate text-[12px]" style={{ color: 'var(--ink-2)' }}>
                                {row.why}
                              </span>
                            ) : (
                              <span className="block truncate text-[12px]" style={{ color: 'var(--ink-3)' }}>
                                {col}
                              </span>
                            )}
                          </span>
                        </span>

                        <span className="flex shrink-0 flex-col items-end gap-0.5">
                          {pm && pm.total > 0 && (
                            <span
                              className="font-mono-num rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                              style={{
                                background: pm.pct >= 70 ? 'var(--herb-soft)' : 'var(--surface-muted)',
                                color: pm.pct >= 70 ? 'var(--herb-deep)' : 'var(--ink-3)',
                              }}
                            >
                              {pm.have}/{pm.total} pantry
                            </span>
                          )}
                          {row.why && (
                            <span className="text-[11px]" style={{ color: 'var(--ink-3)' }}>
                              {col}
                            </span>
                          )}
                        </span>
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
                {recipes.length} recipes · AI craving &amp; pantry search
              </span>
              <span className="hidden items-center gap-3 sm:flex">
                <span>↵ Ask AI / Open</span>
                <span>Esc to close</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
