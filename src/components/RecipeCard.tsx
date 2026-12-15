import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import type { ActiveTimer, CardMode, Recipe, RecipeProgress } from '../types/recipe';
import {
  assignCooks,
  computeEmptyWhiteMasks,
  getCumulativeSpans,
  getNextAvailableCells,
  isCellLocked,
  isGroupDone,
  isMergeUnlocked,
  isReopenBlocked,
  isRowCoveredByDone,
  isRowDone,
  recipeKind,
} from '../lib/flowchart';
import { buildIngredientSections, fmtClock, fmtDuration, scaleIngredientParts } from '../lib/scaling';
import { classifyAction, FoodIcon } from './Icons';
import { IngredientStudioIcon } from './IngredientStudioIcon';
import { DishImage } from './DishImage';
import { RecipeVideoPanel } from './RecipeVideoPanel';
import { fmtTimestamp } from '../lib/videoImport';
import { enrichRecipe } from '../lib/planner';
import { ArrowLeft, ArrowLeftRight, ArrowRight, BookOpen, Check, CheckCircle2, ExternalLink, Image as ImageIcon, Pause, Pencil, Play, RotateCcw, ShoppingBasket, Timer, Trash2, Utensils, X } from 'lucide-react';
import { YFL_VIDEOS } from '../data/yflVideos';
import { OriginalCardModal } from './OriginalCardModal';
import { YesChefNeonSign } from './BrandMotifs';
import { canonicalName } from '../lib/ingredients';
import {
  getDefaultCellLabel,
  getDefaultIngredientHint,
  getSmartDefaultsForRecipe,
} from '../lib/shortcuts';

interface RecipeCardProps {
  recipe: Recipe;
  progress: RecipeProgress;
  timers: Record<number, ActiveTimer>;
  onBackToLibrary: () => void;
  backLabel?: string;
  onModeChange: (mode: CardMode) => void;
  onServingsChange: (nextServ: number) => void;
  onTapCell: (cellIndex: number, clientX: number, clientY: number) => void;
  onTapTimer: (cellIndex: number, cx?: number, cy?: number) => void;
  onTapShopRow: (lineIndex: number, clientX: number, clientY: number) => void;
  onReset: () => void;
  /** Only for recipes the cook added (shows a Delete action) */
  onDelete?: () => void;
  /** Rename the recipe title (persists across sessions, devices, and search) */
  onRenameTitle?: (nextTitle: string) => void;
  inCart?: boolean;
  onToggleCart?: () => void;
  onGoToCart?: () => void;
  substitutions?: Record<string, string>;
  onOpenSubstitutions?: (ingredient: string) => void;
  onMarkCooked?: () => void;
  onNextRecipe: () => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  progress,
  timers,
  onBackToLibrary,
  backLabel = 'Back',
  onDelete,
  onRenameTitle,
  inCart,
  onToggleCart,
  onGoToCart,
  substitutions,
  onOpenSubstitutions,
  onMarkCooked,
  onModeChange,
  onServingsChange,
  onTapCell,
  onTapTimer,
  onTapShopRow,
  onReset,
  onNextRecipe,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const [hazeRunId, setHazeRunId] = useState(0);
  const [scrubbing, setScrubbing] = useState(false);
  const [displayServ, setDisplayServ] = useState(progress.serv);
  const [flashQty, setFlashQty] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(recipe.title);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditingTitle(false);
    setTitleDraft(recipe.title);
  }, [recipe.slug, recipe.title]);

  const commitTitleEdit = () => {
    const clean = titleDraft.replace(/\s+/g, ' ').trim();
    setEditingTitle(false);
    if (!clean || clean === recipe.title) {
      setTitleDraft(recipe.title);
      return;
    }
    onRenameTitle?.(clean);
  };
  const [dirFontIdx, setDirFontIdx] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('yesschef-dir-font-idx'));
      return Number.isInteger(saved) && saved >= 0 && saved <= 3 ? saved : 1;
    } catch {
      return 1;
    }
  });
  const handleDirFontChange = (next: number) => {
    setDirFontIdx(next);
    try {
      localStorage.setItem('yesschef-dir-font-idx', String(next));
    } catch {
      // ignore
    }
  };
  const headerEnriched = useMemo(() => enrichRecipe(recipe), [recipe]);
  const smartDefaults = useMemo(() => getSmartDefaultsForRecipe(recipe), [recipe]);
  const displaySource = useMemo(() => {
    const raw = (recipe.sourceText || '').trim();
    if (raw) {
      const embeddedUrl = raw.match(/https?:\/\/[^\s)>,]+/i)?.[0] || null;
      const url = recipe.sourceUrl || embeddedUrl || null;
      const shortLabel = (() => {
        if (/crossroads kitchen/i.test(raw)) return 'Crossroads Kitchen';
        if (/noor baqtiar/i.test(raw)) return 'Noor Baqtiar';
        if (/panacea palm/i.test(raw)) return 'Panacea Palm';
        if (/jane on fillmore/i.test(raw)) return 'Jane on Fillmore';
        if (/bon app[eé]tit/i.test(raw)) return 'Bon Appétit';
        if (/hebbar'?s kitchen/i.test(raw)) return "Hebbar's Kitchen";
        if (/pick up limes/i.test(raw)) return 'Pick Up Limes';
        if (/truffles on the rocks/i.test(raw)) return 'Truffles On The Rocks';
        if (/drifter'?s joint/i.test(raw)) return "Drifter's Joint";
        if (/kricket club/i.test(raw)) return 'Kricket Club';
        if (/lava'?s kitchen/i.test(raw)) return "Lava's Kitchen";
        if (/handwritten recipe card/i.test(raw)) return 'Recipe Card';
        if (/cafe menu recreation/i.test(raw)) return 'Seattle Cafe';
        if (/google search/i.test(raw)) return 'Google Search';
        if (/your food lab/i.test(raw)) return 'Your Food Lab';

        let s = raw
          .replace(/^source\s*:\s*/i, '')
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
      })();

      let hostLabel: string | null = null;
      if (url) {
        try {
          hostLabel = new URL(url).hostname.replace(/^www\./i, '');
        } catch {
          hostLabel = 'Link';
        }
      }
      if (!shortLabel && !url) return null;
      return { text: shortLabel || hostLabel || 'Source', url, hostLabel };
    }
    if (!recipe.source) {
      const yfl = YFL_VIDEOS[recipe.slug];
      if (yfl) {
        return {
          text: 'Your Food Lab',
          url: `https://www.youtube.com/watch?v=${yfl.videoId}`,
          hostLabel: 'YouTube',
        };
      }
    }
    return null;
  }, [recipe.sourceText, recipe.sourceUrl, recipe.source, recipe.slug]);
  const [videoStart, setVideoStart] = useState<{ t: number; n: number } | null>(null);
  const videoRef = useRef<HTMLDivElement>(null);
  const seekVideo = (t: number) => {
    setVideoStart(prev => ({ t, n: (prev?.n ?? 0) + 1 }));
    requestAnimationFrame(() => videoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const [checkedSteps, setCheckedSteps] = useState<Set<number>>(new Set());
  const [cookedBanner, setCookedBanner] = useState(false);
  const [cardImageOpen, setCardImageOpen] = useState(false);
  const [isPhone, setIsPhone] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false
  );
  const [isFoldInner, setIsFoldInner] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 640px) and (max-width: 1023px)').matches
      : false
  );
  useEffect(() => {
    const mqPhone = window.matchMedia('(max-width: 639px)');
    const mqInner = window.matchMedia('(min-width: 640px) and (max-width: 1023px)');
    const onChange = () => {
      setIsPhone(mqPhone.matches);
      setIsFoldInner(mqInner.matches);
    };
    onChange();
    mqPhone.addEventListener('change', onChange);
    mqInner.addEventListener('change', onChange);
    return () => {
      mqPhone.removeEventListener('change', onChange);
      mqInner.removeEventListener('change', onChange);
    };
  }, []);
  const [cooks, setCooks] = useState<1 | 2>(() => {
    try {
      return localStorage.getItem('yesschef-cooks') === '2' ? 2 : 1;
    } catch {
      return 1;
    }
  });
  const directionsRef = useRef<HTMLDivElement>(null);

  const handleCooksChange = (next: 1 | 2) => {
    setCooks(next);
    try {
      localStorage.setItem('yesschef-cooks', String(next));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    setDisplayServ(progress.serv);
    setCheckedSteps(new Set());
    setCookedBanner(false);
  }, [recipe.slug]);

  const handleServingsChange = (nextServ: number) => {
    if (nextServ === progress.serv) return;
    onServingsChange(nextServ);
    setHazeRunId(id => id + 1);
    setScrubbing(true);
    setTimeout(() => {
      setDisplayServ(nextServ);
      setFlashQty(true);
      setScrubbing(false);
      setTimeout(() => setFlashQty(false), 700);
    }, 220);
  };

  const doneSet = useMemo(() => new Set(progress.done), [progress.done]);
  const shopSet = useMemo(() => new Set(progress.shop), [progress.shop]);
  const isCook = progress.mode === 'cook';
  const kind = recipeKind(recipe);
  const totalCells = recipe.cells.length;
  const shopTotal = recipe.lines.filter(l => !l.h).length;
  const pct = isCook
    ? totalCells
      ? Math.round((doneSet.size / totalCells) * 100)
      : 0
    : shopTotal
      ? Math.round((shopSet.size / shopTotal) * 100)
      : 0;

  const unlocked = isMergeUnlocked(recipe, doneSet);
  const isAllDone = isCook && totalCells > 0 && doneSet.size === totalCells;
  const nextSet = useMemo(() => getNextAvailableCells(recipe, doneSet), [recipe, doneSet]);

  const ncols = useMemo(() => recipe.cells.reduce((m, c) => Math.max(m, c.col + 1), 0), [recipe.cells]);
  const firstSharedCol = useMemo(() => {
    let min: number | null = null;
    recipe.cells.forEach(c => {
      if (c.shared && (min === null || c.col < min)) min = c.col;
    });
    return min;
  }, [recipe.cells]);

  const cumulativeSpans = useMemo(() => getCumulativeSpans(recipe), [recipe]);
  const emptyWhiteMasks = useMemo(() => computeEmptyWhiteMasks(recipe, doneSet, ncols), [recipe, doneSet, ncols]);
  const cookAssignment = useMemo(() => assignCooks(recipe, cooks, doneSet), [recipe, cooks, doneSet]);

  const stages = useMemo(() => {
    const list: Array<{ label: string; state: 'done' | 'now' | '' }> = [];
    if (recipe.groups && recipe.groups.length > 1) {
      recipe.groups.forEach((g, gi) => {
        const tCells = recipe.cells.map((c, i) => ({ c, i })).filter(x => !x.c.shared && x.c.track === gi);
        if (!tCells.length) return;
        const allD = tCells.every(x => doneSet.has(x.i));
        const anyD = tCells.some(x => doneSet.has(x.i));
        list.push({ label: g.name || `Part ${gi + 1}`, state: allD ? 'done' : anyD || gi === 0 ? 'now' : '' });
      });
      if (recipe.cells.some(c => c.shared)) {
        const sCells = recipe.cells.map((c, i) => ({ c, i })).filter(x => x.c.shared);
        const allS = sCells.every(x => doneSet.has(x.i));
        list.push({ label: kind === 'drink' ? 'Strain & Serve' : 'Merge & Finish', state: allS ? 'done' : unlocked ? 'now' : '' });
      }
    } else {
      list.push({ label: kind === 'drink' ? 'Mix & Chill' : 'Prep & Cook', state: pct >= 50 ? 'done' : 'now' });
      list.push({ label: kind === 'drink' ? 'Pour & Garnish' : 'Finish & Serve', state: isAllDone ? 'done' : pct >= 50 ? 'now' : '' });
    }
    return list;
  }, [recipe, doneSet, unlocked, kind, pct, isAllDone]);

  const ratio = displayServ / progress.baseServ;
  const unitWord =
    kind === 'drink'
      ? progress.serv === 1
        ? 'drink'
        : 'drinks'
      : progress.serv === 1
        ? 'serving'
        : 'servings';
  const doneVerb = kind === 'drink' ? 'poured & ready' : kind === 'dessert' ? 'sweet & ready' : 'plated & ready';

  const colTemplate = isPhone
    ? ncols <= 4
      ? `minmax(112px, 1.35fr) ${Array.from({ length: ncols }, () => 'minmax(46px, 0.72fr)').join(' ')}`
      : `minmax(104px, 1.2fr) ${Array.from({ length: ncols }, () => 'minmax(44px, 0.68fr)').join(' ')}`
    : isFoldInner
      ? `minmax(176px, 1.55fr) ${Array.from({ length: ncols }, () => 'minmax(68px, 0.72fr)').join(' ')}`
      : `minmax(220px, 1.85fr) ${Array.from({ length: ncols }, () => 'minmax(84px, 0.72fr)').join(' ')}`;
  const gridMinWidth = isPhone
    ? ncols >= 6
      ? 104 + ncols * 46 + 4
      : undefined
    : isFoldInner
      ? ncols >= 8
        ? 176 + ncols * 68 + 4
        : undefined
      : Math.max(580, 220 + ncols * 84 + 4);

  return (
    <motion.div
      key={recipe.slug}
      initial={false} // page entry is the CSS blur-in on the wrapper (App)
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
    >
      {/* Top Action Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
        <button
          type="button"
          onClick={onBackToLibrary}
          aria-label={backLabel}
          className="group inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border pr-3 pl-2.5 text-[12.5px] font-semibold transition-all hover:opacity-90 active:scale-[0.97] sm:min-h-[36px] sm:pr-3.5 sm:pl-3 sm:text-[13px]"
          style={{
            background: 'var(--surface-raised)',
            borderColor: 'var(--hairline-strong)',
            color: 'var(--ink)',
          }}
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:-translate-x-0.5 sm:h-4 sm:w-4" />
          <span className="sm:hidden">Back</span>
          <span className="hidden sm:inline">{backLabel}</span>
        </button>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setCardImageOpen(true)}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold transition-transform active:scale-[0.97] sm:min-h-[36px] sm:px-3.5 sm:text-[13px]"
            style={{
              background: 'var(--surface-raised)',
              borderColor: 'var(--hairline-strong)',
              color: 'var(--ink)',
            }}
          >
            <ImageIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Card image</span>
          </button>
          {inCart && onGoToCart && (
            <button
              type="button"
              onClick={onGoToCart}
              className="cursor-pointer border-0 bg-transparent p-0 text-[12.5px] font-semibold underline sm:text-[13px]"
              style={{ color: 'var(--ink-2)' }}
            >
              View groceries
            </button>
          )}
          {onToggleCart && (
            <button
              type="button"
              onClick={onToggleCart}
              aria-pressed={!!inCart}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold transition-transform active:scale-[0.97] sm:min-h-[36px] sm:px-3.5 sm:text-[13px]"
              style={{
                background: inCart ? 'var(--herb-solid)' : 'var(--ink)',
                borderColor: inCart ? 'var(--herb-solid)' : 'var(--ink)',
                color: inCart ? 'var(--on-herb)' : 'var(--bg)',
              }}
            >
              {inCart ? <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <ShoppingBasket className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
              {inCart ? 'In cart' : 'Add to cart'}
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold"
              style={{ background: 'transparent', borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete recipe
            </button>
          )}
        </div>
      </div>

      {/* Hero Interactive Recipe Card */}
      <article
        ref={cardRef}
        data-card-sound
        onPointerMove={e => {
          const el = cardRef.current;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          el.style.setProperty('--my', `${e.clientY - rect.top}px`);
        }}
        onPointerLeave={() => {
          const el = cardRef.current;
          if (!el) return;
          el.style.setProperty('--mx', '-400px');
          el.style.setProperty('--my', '-400px');
        }}
        className="hero-spotlight relative overflow-clip rounded-[16px] border sm:rounded-[24px]"
        style={{
          background: 'var(--surface)',
          color: 'var(--ink)',
          borderColor: 'var(--hairline)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Subtle Top Progress Hairline */}
        <div className="h-[3px] w-full overflow-hidden" style={{ background: 'var(--bg-subtle)' }}>
          <motion.div
            className="h-full w-full origin-left"
            animate={{ scaleX: pct / 100 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{ background: 'var(--herb)' }}
          />
        </div>

        {/* Row 1: Dish One-Line Artwork + Editorial Title & Metadata + Standardized Pill Toggle */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-3.5 pt-3.5 pb-3 sm:gap-5 sm:px-7 sm:pt-6 sm:pb-5"
          style={{ borderColor: 'var(--hairline)' }}
        >
          <div className="flex min-w-0 flex-[1_1_240px] items-center gap-3.5 sm:flex-[1_1_360px] sm:gap-5">
            <div
              data-testid="recipe-hero-image"
              className="relative h-[82px] w-[82px] shrink-0 overflow-hidden rounded-[18px] border p-1 sm:h-[116px] sm:w-[116px] sm:rounded-[22px] sm:p-1.5"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
            >
              <DishImage recipe={recipe} eager />
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-0.5 text-[11px] font-bold tracking-[0.04em] uppercase sm:mb-1 sm:text-[12px]" style={{ color: 'var(--accent)' }}>
                {(recipe.collections || ['Cookbook']).join(' · ')}
              </div>
              {editingTitle ? (
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    commitTitleEdit();
                  }}
                  className="mb-1.5 flex items-center gap-1.5 sm:mb-2"
                >
                  <input
                    ref={titleInputRef}
                    type="text"
                    autoFocus
                    maxLength={120}
                    value={titleDraft}
                    onChange={e => setTitleDraft(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Escape') {
                        setEditingTitle(false);
                        setTitleDraft(recipe.title);
                      }
                    }}
                    aria-label="Recipe title"
                    className="min-w-0 flex-1 rounded-xl border-2 px-2.5 py-1 text-[18px] leading-[1.2] font-extrabold tracking-[-0.02em] outline-none sm:px-3 sm:py-1.5 sm:text-[26px]"
                    style={{
                      background: 'var(--surface-raised)',
                      borderColor: 'var(--accent)',
                      color: 'var(--ink)',
                    }}
                  />
                  <button
                    type="submit"
                    aria-label="Save recipe title"
                    title="Save title"
                    className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 transition-transform active:scale-95 sm:h-9 sm:w-9"
                    style={{ background: 'var(--herb-solid)', color: 'var(--on-herb)' }}
                  >
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTitle(false);
                      setTitleDraft(recipe.title);
                    }}
                    aria-label="Cancel editing title"
                    title="Cancel"
                    className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border bg-transparent transition-transform active:scale-95 sm:h-9 sm:w-9"
                    style={{ borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <div className="group mb-1 flex items-start gap-1.5 sm:mb-1.5 sm:gap-2">
                  <h1
                    className="m-0 min-w-0 text-[20px] leading-[1.14] font-extrabold tracking-[-0.028em] sm:text-[32px]"
                    style={{ color: 'var(--ink)', textWrap: 'balance' }}
                  >
                    {recipe.title}
                  </h1>
                  {onRenameTitle && (
                    <button
                      type="button"
                      onClick={() => {
                        setTitleDraft(recipe.title);
                        setEditingTitle(true);
                        setTimeout(() => {
                          titleInputRef.current?.focus();
                          titleInputRef.current?.select();
                        }, 15);
                      }}
                      aria-label="Edit recipe title"
                      title="Edit recipe title"
                      className="mt-0.5 grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full border bg-transparent opacity-65 transition-all hover:opacity-100 active:scale-95 sm:mt-1 sm:h-8 sm:w-8"
                      style={{ borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
              <p className="m-0 text-[12px] sm:text-[13.5px]" style={{ color: 'var(--ink-2)' }}>
                {recipe.serves || `${recipe.cells.length} steps`}
              </p>
              {recipe.source && (
                <button
                  type="button"
                  onClick={() => seekVideo(0)}
                  className="mt-1.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-semibold sm:mt-2 sm:py-1 sm:text-[12.5px]"
                  style={{ borderColor: 'var(--hairline-strong)', background: 'transparent', color: 'var(--ink-2)' }}
                >
                  <span aria-hidden>▶</span> From {recipe.source.channel || 'YouTube'}
                  {recipe.source.isShort ? ' · Short' : ''}
                </button>
              )}
              {displaySource && (
                <div
                  data-testid="recipe-source"
                  className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[11.5px] leading-snug sm:mt-2 sm:text-[12.5px]"
                  style={{ color: 'var(--ink-3)' }}
                >
                  <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--ink-2)' }}>
                    <BookOpen className="h-3 w-3 shrink-0 translate-y-[1px]" />
                    Source:
                  </span>
                  <span className="min-w-0 break-words" style={{ color: 'var(--ink-2)' }}>
                    {displaySource.text}
                  </span>
                  {displaySource.url && (
                    <a
                      href={displaySource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold no-underline transition-opacity hover:opacity-80"
                      style={{
                        borderColor: 'var(--hairline-strong)',
                        background: 'var(--surface-muted)',
                        color: 'var(--ink)',
                      }}
                    >
                      <span>{displaySource.hostLabel || 'Open'}</span>
                      <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                    </a>
                  )}
                </div>
              )}
              {headerEnriched.pairingLabel && (
                <div
                  data-testid="recipe-pairing"
                  className="mt-1 flex flex-wrap items-baseline gap-x-1.5 text-[11.5px] leading-snug sm:text-[12.5px]"
                  style={{ color: 'var(--ink-3)' }}
                >
                  <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--ink-2)' }}>
                    <Utensils className="h-3 w-3 shrink-0 translate-y-[1px]" />
                    Pair with:
                  </span>
                  <span className="min-w-0 break-words" style={{ color: 'var(--ink-2)' }}>
                    {headerEnriched.pairingLabel.replace(/^Pair with\s+/i, '')}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Standardized Rounded-Full Segmented Shop / Cook Toggle */}
            <div
              className="inline-flex h-9 items-center rounded-full border p-0.5 sm:h-10 sm:p-1"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
              role="tablist"
            >
              {(['shop', 'cook'] as CardMode[]).map(m => {
                const active = progress.mode === m;
                return (
                  <button
                    key={m}
                    role="tab"
                    aria-selected={active}
                    onClick={() => onModeChange(m)}
                    className="relative h-7 cursor-pointer rounded-full border-0 bg-transparent px-3 text-[12.5px] font-semibold transition-colors active:scale-[0.97] sm:h-8 sm:px-4 sm:text-[13px]"
                    style={{ color: active ? 'var(--ink)' : 'var(--ink-2)' }}
                  >
                    {active && (
                      <motion.span
                        layoutId="mode-thumb"
                        transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                        className="absolute inset-0 rounded-full"
                        style={{ background: 'var(--surface-raised)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
                      />
                    )}
                    <span className="relative z-10">{m === 'shop' ? 'Shop' : kind === 'drink' ? 'Mix' : 'Cook'}</span>
                  </button>
                );
              })}
            </div>

            {/* Quiet Percentage Pill */}
            <span
              className="font-mono-num inline-flex h-9 min-w-[46px] items-center justify-center rounded-full border px-2.5 text-[12px] font-bold sm:h-10 sm:min-w-[54px] sm:px-3 sm:text-[13px]"
              style={{
                background: pct > 0 ? 'var(--herb-soft)' : 'var(--surface-raised)',
                borderColor: pct > 0 ? 'var(--herb-border)' : 'var(--hairline)',
                color: pct > 0 ? 'var(--herb-deep)' : 'var(--ink-2)',
              }}
            >
              {pct}%
            </span>
          </div>
        </div>

        {/* Effort Upfront Strip (Make in · Difficulty · Items · Cleanup) */}
        <div
          className="grid grid-cols-4 divide-x border-b"
          style={{ borderColor: 'var(--hairline)', background: 'var(--surface)' }}
        >
          {[
            { label: 'Make in', value: fmtDuration(headerEnriched.timeMinutes) },
            { label: 'Difficulty', value: headerEnriched.difficulty },
            { label: 'Items', value: `${headerEnriched.itemCount}` },
            { label: 'Cleanup', value: headerEnriched.cleanupLevel },
          ].map(stat => (
            <div key={stat.label} className="px-2.5 py-2 text-center sm:px-5 sm:py-2.5" style={{ borderColor: 'var(--hairline)' }}>
              <div className="text-[10px] font-bold tracking-[0.06em] uppercase sm:text-[10.5px]" style={{ color: 'var(--ink-3)' }}>
                {stat.label}
              </div>
              <div className="font-mono-num mt-0.5 text-[12.5px] font-extrabold sm:text-[14px]" style={{ color: 'var(--ink)' }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Row 2: Single Unified Controls Strip (Servings + Quiet Stage Breadcrumb + Reset) */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-2 sm:gap-3 sm:px-7 sm:py-3"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
        >
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Standardized Rounded-Full Servings Stepper (Food defaults to 4 = 2 people × 2 meals: Dinner + Next-Day Lunch) */}
            {(() => {
              const isCoupleFood = kind === 'food';
              const stepSize = isCoupleFood ? 2 : 1;
              const minServ = isCoupleFood ? 2 : 1;
              const mealsForTwo = isCoupleFood && progress.serv % 2 === 0 ? progress.serv / 2 : null;
              const coupleHint =
                mealsForTwo === 2
                  ? '2 ppl · 2 meals'
                  : mealsForTwo === 1
                    ? '2 ppl · 1 meal'
                    : mealsForTwo
                      ? `2 ppl · ${mealsForTwo} meals`
                      : null;
              return (
                <div
                  data-rich-sound
                  title={
                    mealsForTwo === 2
                      ? '4 servings = 2 people × 2 meals (dinner + next-day lunch)'
                      : mealsForTwo
                        ? `${progress.serv} servings = 2 people × ${mealsForTwo} meal${mealsForTwo > 1 ? 's' : ''}`
                        : undefined
                  }
                  className="inline-flex h-8 items-center rounded-full border px-0.5 sm:h-9 sm:px-1"
                  style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)' }}
                >
                  <button
                    onClick={() => handleServingsChange(Math.max(minServ, progress.serv - stepSize))}
                    aria-label="Decrease servings"
                    className="grid h-6 w-6 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[15px] font-semibold transition-colors hover:bg-black/5 active:scale-90 sm:h-7 sm:w-7 sm:text-[16px]"
                    style={{ color: 'var(--ink)' }}
                  >
                    −
                  </button>
                  <span className="font-mono-num inline-flex items-center gap-1.5 px-1.5 text-center text-[12px] font-semibold sm:px-2 sm:text-[13px]" style={{ color: 'var(--ink)' }}>
                    <span>
                      {progress.serv} {unitWord}
                    </span>
                    {coupleHint && (
                      <span
                        className="rounded-full px-1.5 py-px text-[10px] font-bold"
                        style={{ background: 'var(--surface-muted)', color: 'var(--ink-2)' }}
                      >
                        {coupleHint}
                      </span>
                    )}
                  </span>
                  <button
                    onClick={() => handleServingsChange(Math.min(16, progress.serv + stepSize))}
                    aria-label="Increase servings"
                    className="grid h-6 w-6 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[15px] font-semibold transition-colors hover:bg-black/5 active:scale-90 sm:h-7 sm:w-7 sm:text-[16px]"
                    style={{ color: 'var(--ink)' }}
                  >
                    +
                  </button>
                </div>
              );
            })()}

            {/* Standardized Rounded-Full 1 Cook | 2 Cooks Switcher (Cute 3D Chefs) */}
            <div
              className="inline-flex h-8 items-center rounded-full border p-0.5 sm:h-9"
              style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)' }}
              role="group"
              aria-label="Number of cooks"
            >
              {([1, 2] as const).map(n => {
                const active = cooks === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleCooksChange(n)}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border-0 px-2 text-[11.5px] font-semibold transition-all active:scale-95 sm:h-7 sm:gap-1.5 sm:px-2.5 sm:text-[12.5px]"
                    style={{
                      background: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--surface)' : 'var(--ink-2)',
                    }}
                  >
                    <span className="inline-flex items-center -space-x-1.5">
                      <img src="/assets/chefs/chef-1.png" alt="" width={16} height={16} className="h-4 w-4 object-contain sm:h-[18px] sm:w-[18px]" />
                      {n === 2 && (
                        <img src="/assets/chefs/chef-2.png" alt="" width={16} height={16} className="h-4 w-4 object-contain sm:h-[18px] sm:w-[18px]" />
                      )}
                    </span>
                    <span>{n === 1 ? '1 cook' : '2 cooks'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quiet Inline Stage Text (no boxed pill clutter) */}
            <div className="hidden items-center gap-2 text-[12.5px] md:flex" style={{ color: 'var(--ink-3)' }}>
              {stages.map((s, i) => (
                <React.Fragment key={s.label}>
                  {i > 0 && <span className="opacity-40">·</span>}
                  <span
                    style={{
                      color:
                        s.state === 'done'
                          ? 'var(--herb)'
                          : s.state === 'now'
                            ? 'var(--ink)'
                            : 'var(--ink-3)',
                      fontWeight: s.state === 'now' || s.state === 'done' ? 600 : 500,
                    }}
                  >
                    {s.label}
                  </span>
                </React.Fragment>
              ))}
            </div>

            {(progress.done.length > 0 || progress.shop.length > 0) && (
              <button
                onClick={onReset}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border bg-transparent px-3 text-[12.5px] font-semibold transition-colors hover:opacity-80"
                style={{ borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Interactive Grid + Gmail AI-Inbox Frosted Haze Curtain */}
        <div data-rich-sound className="overflow-x-auto px-2 pt-2.5 pb-3 sm:px-6 sm:pt-5 sm:pb-6">
          <div
            className="relative overflow-hidden rounded-[10px] border-[1.5px] sm:rounded-[12px]"
            // Wide recipes (6+ steps on phones, or very wide on desktop) scroll sideways instead of clipping
            style={{ borderColor: 'var(--grid-line)', background: 'var(--surface)', minWidth: isCook ? gridMinWidth : undefined }}
          >
            {/* Gmail AI-Inbox Luminous Haze Wave */}
            {hazeRunId > 0 && (
              <motion.div
                key={hazeRunId}
                initial={{ x: '-55%', opacity: 0 }}
                animate={{ x: '260%', opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.76, ease: [0.32, 0.04, 0.2, 1] }}
                className="haze-curtain pointer-events-none absolute -top-[15%] -bottom-[15%] left-0 z-30 w-[52%] -skew-x-12"
              />
            )}

            {isCook ? (
              <LayoutGroup id={`chefs-${recipe.slug}`}>
              <div
                className="relative grid w-full sm:min-w-[580px]"
                style={{
                  gridTemplateColumns: colTemplate,
                  gridTemplateRows: `repeat(${recipe.lines.length}, minmax(${isPhone ? 34 : 52}px, auto))`,
                }}
              >
                {/* Layer 0: ONE single continuous green diagonal-bar sheet behind the entire grid */}
                <div
                  aria-hidden="true"
                  className="done-hatch-sheet pointer-events-none absolute inset-0 z-0"
                />

                {/* Layer 1a: Clean Cooking-for-Engineers empty pass-through blocks (no internal row lines; only group boundary dividers) */}
                {emptyWhiteMasks.map(m => (
                  <div
                    key={`mask-${m.row}-${m.col}`}
                    aria-hidden="true"
                    className="pointer-events-none z-[1]"
                    style={{
                      gridColumn: m.col + 2,
                      gridRow: m.row + 1,
                      background: m.transparent ? 'transparent' : 'var(--surface)',
                      borderTop: m.borderTop ? '1.5px solid var(--grid-line)' : 'none',
                    }}
                  />
                ))}

                {/* Layer 1b: ONE single continuous gray diagonal-bar sheet behind locked shared columns */}
                {!unlocked && firstSharedCol !== null && (
                  <div
                    aria-hidden="true"
                    className="locked-hatch pointer-events-none z-[1]"
                    style={{
                      gridColumn: `${firstSharedCol + 2} / ${ncols + 2}`,
                      gridRow: `1 / ${recipe.lines.length + 1}`,
                    }}
                  />
                )}

                {/* Ingredient Column (transparent when done to reveal continuous Layer 0 diagonal bars) */}
                {recipe.lines.map((line, i) => {
                  if (line.h) {
                    const groupDone = isGroupDone(recipe, i, doneSet);
                    const gIdx = (recipe.groups || []).findIndex(g => g.from === i);
                    const owner = gIdx !== -1 ? cookAssignment.trackOwner[gIdx] || 1 : 1;
                    return (
                      <div
                        key={`line-${i}`}
                        className={`relative z-[2] flex min-h-[26px] items-center justify-between gap-1.5 border-r-[1.5px] px-2 py-1 text-[10.5px] font-bold transition-colors sm:min-h-[38px] sm:gap-2 sm:px-4 sm:py-2 sm:text-[12.5px] ${
                          groupDone ? 'ing-done-bg' : ''
                        }`}
                        style={{
                          gridColumn: 1,
                          gridRow: i + 1,
                          background: groupDone ? 'transparent' : 'var(--surface-muted)',
                          color: groupDone ? 'var(--herb-deep)' : 'var(--accent)',
                          borderRightColor: 'var(--grid-line)',
                          borderTop: i === 0 ? 'none' : '1.5px solid var(--grid-line)',
                        }}
                      >
                        <span className="truncate">{line.t.replace(/:$/, '')}</span>
                        {cooks === 2 && (
                          <span
                            className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold"
                            style={{
                              background: owner === 2 ? '#EFF6FF' : '#FFF1F2',
                              borderColor: owner === 2 ? '#BFDBFE' : '#FECDD3',
                              color: owner === 2 ? '#1D4ED8' : '#BE123C',
                            }}
                          >
                            <img
                              src={`/assets/chefs/chef-${owner}.png`}
                              alt=""
                              width={16}
                              height={16}
                              className="h-4 w-4 object-contain"
                            />
                            <span>Chef {owner}</span>
                          </span>
                        )}
                      </div>
                    );
                  }

                  const fullyDone = isRowDone(recipe, i, doneSet);
                  const activeDone = !fullyDone && isRowCoveredByDone(recipe, i, doneSet);
                  const rowDone = fullyDone || activeDone;
                  const parts = scaleIngredientParts(line.t, ratio);

                  return (
                    <div
                      key={`line-${i}`}
                      className={`relative z-[2] flex min-h-[34px] items-center gap-1.5 border-r-[1.5px] px-2 py-1.5 text-[11.5px] leading-[1.25] transition-colors sm:min-h-[52px] sm:gap-3 sm:px-4 sm:py-3 sm:text-[13.5px] sm:leading-snug ${
                        rowDone ? 'ing-done-bg' : ''
                      }`}
                      style={{
                        gridColumn: 1,
                        gridRow: i + 1,
                        background: rowDone ? 'transparent' : 'var(--surface)',
                        borderRightColor: 'var(--grid-line)',
                        borderTop: i === 0 ? 'none' : '1.5px solid var(--grid-line)',
                        color: fullyDone ? 'var(--herb-deep)' : 'var(--ink)',
                      }}
                    >
                      <IngredientStudioIcon
                        ingredient={line.t}
                        size={isPhone ? 18 : 30}
                        className={fullyDone ? 'opacity-65' : ''}
                      />
                      <span
                        className="transition-all duration-300"
                        style={{
                          filter: scrubbing ? 'blur(6px)' : 'blur(0px)',
                          opacity: scrubbing ? 0.28 : fullyDone ? 0.72 : 1,
                          transform: scrubbing ? 'translateX(5px)' : 'translateX(0)',
                          textDecoration: fullyDone ? 'line-through' : 'none',
                          textDecorationColor: 'var(--herb)',
                          transitionDelay: `${Math.min(i * 18, 220)}ms`,
                        }}
                      >
                        {parts.map((p, pi) =>
                          p.isQty ? (
                            <span
                              key={pi}
                              className="rounded px-1 font-bold transition-colors duration-500"
                              style={{
                                background: flashQty ? 'var(--accent-soft)' : 'transparent',
                                color: flashQty ? 'var(--accent)' : 'var(--ink)',
                              }}
                            >
                              {p.text}
                            </span>
                          ) : (
                            <React.Fragment key={pi}>{p.text}</React.Fragment>
                          )
                        )}
                      </span>
                    </div>
                  );
                })}

                {/* Parallel Track Dividers (dissolve smoothly when tracks merge) */}
                {recipe.tracks >= 2 &&
                  recipe.groups.map((g, gi) => {
                    if (gi === 0 || g.from === 0) return null;
                    const endLine = firstSharedCol === null ? ncols + 2 : firstSharedCol + 2;
                    return (
                      <motion.div
                        key={`div-${gi}`}
                        animate={
                          unlocked
                            ? { opacity: 0, scaleX: 0.15, filter: 'blur(5px)' }
                            : { opacity: 1, scaleX: 1, filter: 'blur(0px)' }
                        }
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className="pointer-events-none z-10 h-1 origin-left self-start -translate-y-0.5"
                        style={{
                          gridColumn: `1 / ${endLine}`,
                          gridRow: g.from + 1,
                          background: 'linear-gradient(90deg, var(--accent), var(--herb))',
                        }}
                      />
                    );
                  })}

                {/* Action Cells (opaque cover slides away right-to-left when done, unveiling the single continuous green hatch) */}
                {recipe.cells.map((c, ci) => {
                  const done = doneSet.has(ci);
                  const locked = !done && isCellLocked(recipe, c, doneSet);
                  const reopenBlocked = done && isReopenBlocked(recipe, ci, doneSet);
                  const isNext = !done && !locked && nextSet.has(ci);
                  const [spanStart, spanEnd] = cumulativeSpans[ci];
                  const rowStyle = `${spanStart + 1} / ${spanEnd + 2}`;
                  const verbIcon = locked ? 'lock' : classifyAction(c.label, kind);
                  const displayCellLabel = getDefaultCellLabel(c.label, smartDefaults);
                  const tm = timers[ci];
                  const timerLabel = tm ? fmtClock(tm.remainingSec) : c.timer ? fmtDuration(c.timer) : null;

                  const hasChef1 = cookAssignment.chefCell[1] === ci;
                  const hasChef2 = cooks === 2 && cookAssignment.chefCell[2] === ci;
                  const cellOwner = !c.shared ? cookAssignment.trackOwner[c.track] || 1 : null;

                  return (
                    <motion.button
                      key={`cell-${ci}`}
                      data-cell-idx={ci}
                      data-reopen-blocked={reopenBlocked || undefined}
                      aria-disabled={locked || reopenBlocked || undefined}
                      title={reopenBlocked ? 'Undo later steps first to reopen' : done ? 'Tap to undo' : undefined}
                      whileTap={locked || reopenBlocked ? { x: [-4, 4, -2, 0] } : { scale: 0.975 }}
                      onClick={e => {
                        if ((e.target as HTMLElement).closest('[data-timer-pill]')) return;
                        onTapCell(ci, e.clientX, e.clientY);
                      }}
                      className={`relative z-[2] flex min-h-[34px] flex-col items-center overflow-hidden border-0 px-1 text-center transition-colors sm:min-h-[52px] sm:px-2 ${
                        c.full ? 'justify-start pt-3 sm:pt-7' : 'justify-center py-1.5 sm:py-3'
                      } ${locked ? 'cursor-not-allowed' : reopenBlocked ? 'cursor-default' : 'cursor-pointer'}`}
                      style={{
                        gridColumn: c.col + 2,
                        gridRow: rowStyle,
                        borderLeft: c.col === 0 ? 'none' : '1.5px solid var(--grid-line)',
                        borderRight: c.col === ncols - 1 ? 'none' : '1.5px solid var(--grid-line)',
                        borderTop: spanStart === 0 ? 'none' : '1.5px solid var(--grid-line)',
                        borderBottom: 'none',
                        marginLeft: c.col === 0 ? 0 : '-1.5px',
                        marginTop: 0,
                        background: 'transparent',
                      }}
                    >
                      {/* Opaque Cover Curtain (slides away when completed to reveal seamless Layer 0 green diagonal bars) */}
                      {!locked && (
                        <motion.span
                          initial={false}
                          animate={{ scaleX: done ? 0 : 1 }}
                          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                          className="pointer-events-none absolute inset-0 z-[1] origin-right"
                          style={{
                            background: isNext
                              ? cooks === 2 && cellOwner === 2
                                ? '#EFF6FF'
                                : 'var(--herb-soft)'
                              : 'var(--surface)',
                          }}
                        />
                      )}

                      <span
                        className={`relative z-[3] flex flex-col items-center gap-1 ${c.full ? 'sticky top-28' : ''}`}
                        style={{ opacity: locked ? 0.48 : 1 }}
                      >
                        {/* Running Cute 3D Chef Avatar(s) — smoothly glide across cells via shared layoutId! */}
                        {(hasChef1 || hasChef2) && (
                          <span className="mb-0.5 inline-flex items-center justify-center gap-1">
                            {hasChef1 && (
                              <motion.span
                                layoutId="chef-1-runner"
                                transition={{ type: 'spring', stiffness: 240, damping: 20, mass: 0.9 }}
                                className="inline-flex flex-col items-center"
                                title={cooks === 2 ? 'Chef 1 is here' : 'You are here'}
                              >
                                <motion.span
                                  animate={
                                    isAllDone
                                      ? { y: [0, -7, 0], scale: [1, 1.08, 1] }
                                      : { y: [0, -3.5, 0], rotate: [-4, 4, -4] }
                                  }
                                  transition={{
                                    duration: isAllDone ? 0.9 : 2.1,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  }}
                                  className="grid h-6 w-6 place-items-center rounded-full border-2 bg-white shadow-md sm:h-9 sm:w-9"
                                  style={{ borderColor: '#FF385C' }}
                                >
                                  <img
                                    src="/assets/chefs/chef-1.png"
                                    alt="Chef 1"
                                    width={28}
                                    height={28}
                                    className="h-4 w-4 object-contain sm:h-7 sm:w-7"
                                  />
                                </motion.span>
                                {cooks === 2 && (
                                  <span
                                    className="mt-0.5 rounded-full px-1.5 py-px text-[9.5px] font-extrabold leading-tight"
                                    style={{ background: '#FF385C', color: '#FFFFFF' }}
                                  >
                                    C1
                                  </span>
                                )}
                              </motion.span>
                            )}
                            {hasChef2 && (
                              <motion.span
                                layoutId="chef-2-runner"
                                transition={{ type: 'spring', stiffness: 240, damping: 20, mass: 0.9 }}
                                className="inline-flex flex-col items-center"
                                title="Chef 2 is here"
                              >
                                <motion.span
                                  animate={
                                    isAllDone
                                      ? { y: [0, -7, 0], scale: [1, 1.08, 1] }
                                      : { y: [0, -3.5, 0], rotate: [4, -4, 4] }
                                  }
                                  transition={{
                                    duration: isAllDone ? 0.9 : 2.25,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                    delay: 0.15,
                                  }}
                                  className="grid h-6 w-6 place-items-center rounded-full border-2 bg-white shadow-md sm:h-9 sm:w-9"
                                  style={{ borderColor: '#2563EB' }}
                                >
                                  <img
                                    src="/assets/chefs/chef-2.png"
                                    alt="Chef 2"
                                    width={28}
                                    height={28}
                                    className="h-4 w-4 object-contain sm:h-7 sm:w-7"
                                  />
                                </motion.span>
                                <span
                                  className="mt-0.5 rounded-full px-1.5 py-px text-[9.5px] font-extrabold leading-tight"
                                  style={{ background: '#2563EB', color: '#FFFFFF' }}
                                >
                                  C2
                                </span>
                              </motion.span>
                            )}
                          </span>
                        )}
                        <FoodIcon name={verbIcon} className="h-4 w-4 sm:h-6 sm:w-6" />
                        <span
                          className="max-w-full break-words text-[10.5px] font-bold leading-[1.15] sm:text-[12.5px] sm:leading-tight"
                          style={{ color: done ? 'var(--herb-deep)' : 'var(--ink)' }}
                        >
                          {displayCellLabel}
                        </span>

                        {locked && c.merge && (
                          <span className="max-w-[74px] text-[9.5px] font-semibold leading-tight sm:max-w-[92px] sm:text-[10.5px]" style={{ color: 'var(--ink-3)' }}>
                            Finish tracks to unlock
                          </span>
                        )}

                        {timerLabel && (() => {
                          const isRunning = !!tm?.running && !tm?.finished;
                          const isPaused = !!tm && !tm.running && !tm.finished;
                          const isFinished = !!tm?.finished;
                          const isUrgent = isRunning && (tm?.remainingSec ?? 999) <= 30;
                          const elapsedFrac =
                            tm && tm.totalSec > 0
                              ? Math.max(0, Math.min(1, 1 - tm.remainingSec / tm.totalSec))
                              : 0;
                          return (
                            <span
                              data-timer-pill="true"
                              role="button"
                              tabIndex={locked ? -1 : 0}
                              aria-disabled={locked || undefined}
                              title={
                                locked
                                  ? 'Complete earlier steps to unlock timer'
                                  : isFinished
                                    ? 'Timer done — tap to complete step'
                                    : isRunning
                                      ? 'Tap to pause timer'
                                      : isPaused
                                        ? 'Tap to resume timer'
                                        : 'Tap to start timer'
                              }
                              onClick={e => {
                                e.stopPropagation();
                                onTapTimer(ci, e.clientX, e.clientY);
                              }}
                              onKeyDown={e => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                                  onTapTimer(ci, rect.left + rect.width / 2, rect.top + rect.height / 2);
                                }
                              }}
                              className={`font-mono-num relative z-[4] inline-flex items-center gap-1 overflow-hidden rounded-full border px-2 py-0.5 text-[10px] font-bold transition-transform sm:px-2.5 sm:py-1 sm:text-[11px] ${
                                locked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:scale-[1.04] active:scale-95'
                              } ${isRunning ? 'timer-running-pulse' : ''}`}
                              style={{
                                background: locked
                                  ? 'var(--surface-muted)'
                                  : isFinished
                                    ? 'var(--herb-solid)'
                                    : isUrgent
                                      ? '#DC2626'
                                      : isRunning
                                        ? 'var(--accent-solid)'
                                        : isPaused
                                          ? 'var(--surface-raised)'
                                          : 'var(--gold-soft)',
                                color: locked
                                  ? 'var(--ink-3)'
                                  : isFinished
                                    ? 'var(--on-herb)'
                                    : isRunning
                                      ? 'var(--on-accent)'
                                      : 'var(--gold)',
                                borderColor: locked
                                  ? 'var(--hairline-strong)'
                                  : isFinished
                                    ? 'var(--herb-solid)'
                                    : isUrgent
                                      ? '#DC2626'
                                      : isRunning
                                        ? 'var(--accent-solid)'
                                        : 'var(--gold-border)',
                                borderStyle: isPaused ? 'dashed' : 'solid',
                              }}
                            >
                              {/* Live elapsed progress sweep inside running/paused timer pill */}
                              {(isRunning || isPaused) && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 left-0"
                                  style={{
                                    width: `${Math.round(elapsedFrac * 100)}%`,
                                    background: isRunning ? 'rgba(0,0,0,0.22)' : 'color-mix(in srgb, var(--gold) 18%, transparent)',
                                    transition: 'width 0.25s linear',
                                  }}
                                />
                              )}
                              <span className="relative z-[1] inline-flex items-center gap-1 tabular-nums">
                                {isFinished ? (
                                  <Check className="h-3 w-3 shrink-0" />
                                ) : isRunning ? (
                                  <Pause className="h-2.5 w-2.5 shrink-0" />
                                ) : isPaused ? (
                                  <Play className="h-2.5 w-2.5 shrink-0" />
                                ) : (
                                  <Timer className="h-3 w-3 shrink-0" />
                                )}
                                <span>{isFinished ? 'Done!' : timerLabel}</span>
                              </span>
                            </span>
                          );
                        })()}

                        {/* Self-Drawing SVG Checkmark (rendered when done so undone cells stay compact) */}
                        {done && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.7 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                            className="grid h-4 w-4 place-items-center rounded-full sm:h-5 sm:w-5"
                            style={{ background: 'var(--herb-solid)' }}
                          >
                            <svg className="h-2.5 w-2.5 sm:h-3 sm:w-3" viewBox="0 0 24 24" fill="none" stroke="var(--on-herb)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                              <motion.path
                                d="M5 12.5 10 17.5 19 7"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.36, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
                              />
                            </svg>
                          </motion.span>
                        )}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
              </LayoutGroup>
            ) : (
              /* Shopping Mode: Full-Width Ingredient Checklist */
              <div className="flex flex-col">
                {recipe.lines.map((line, i) => {
                  if (line.h) {
                    return (
                      <div
                        key={`shop-${i}`}
                        className="px-4 py-2 text-[12.5px] font-bold"
                        style={{
                          background: 'var(--surface-muted)',
                          color: 'var(--accent)',
                          borderTop: i === 0 ? 'none' : '1px solid var(--hairline)',
                        }}
                      >
                        {line.t.replace(/:$/, '')}
                      </div>
                    );
                  }
                  const checked = shopSet.has(i);
                  const parts = scaleIngredientParts(line.t, ratio);
                  const subKey = canonicalName(line.t) || line.t.toLowerCase().trim();
                  const activeSub = substitutions?.[subKey];
                  return (
                    <div
                      key={`shop-${i}`}
                      className="flex min-h-[52px] w-full items-center gap-2 pr-3"
                      style={{
                        borderTop: i === 0 ? 'none' : '1px solid var(--hairline)',
                        color: 'var(--ink)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={e => onTapShopRow(i, e.clientX, e.clientY)}
                        className="flex min-h-[52px] min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent px-4 py-3 text-left text-[14px]"
                        style={{ color: 'var(--ink)' }}
                      >
                        <span
                          className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-md border-[1.8px] text-[12px] font-bold transition-colors"
                          style={{
                            background: checked ? 'var(--herb-solid)' : 'transparent',
                            borderColor: checked ? 'var(--herb-solid)' : 'var(--hairline-strong)',
                            color: 'var(--on-herb)',
                          }}
                        >
                          {checked ? '✓' : ''}
                        </span>
                        <IngredientStudioIcon
                          ingredient={line.t}
                          size={30}
                          className={checked ? 'opacity-45' : ''}
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            style={{
                              textDecoration: checked ? 'line-through' : 'none',
                              opacity: checked ? 0.45 : 1,
                            }}
                          >
                            {parts.map((p, pi) =>
                              p.isQty ? (
                                <span key={pi} className="font-bold">
                                  {p.text}
                                </span>
                              ) : (
                                <React.Fragment key={pi}>{p.text}</React.Fragment>
                              )
                            )}
                          </span>
                          {activeSub && (
                            <span
                              className="mt-0.5 block text-[11.5px] font-semibold"
                              style={{ color: 'var(--herb-deep)' }}
                            >
                              → Using {activeSub}
                            </span>
                          )}
                        </span>
                      </button>
                      {onOpenSubstitutions && (
                        <button
                          type="button"
                          onClick={() => onOpenSubstitutions(line.t)}
                          title="See 3 substitution options"
                          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11.5px] font-semibold transition-transform active:scale-95"
                          style={{
                            background: activeSub ? 'var(--herb-soft)' : 'var(--surface-raised)',
                            borderColor: activeSub ? 'var(--herb-border)' : 'var(--hairline-strong)',
                            color: activeSub ? 'var(--herb-deep)' : 'var(--ink-2)',
                          }}
                        >
                          <ArrowLeftRight className="h-3 w-3" />
                          <span>{activeSub ? 'Swapped' : 'Sub'}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Dish Complete Celebration Overlay — Blurred Backdrop + Glowing Crimson Neon "yes, chef!" Card */}
        <AnimatePresence>
          {isAllDone && (
            <motion.div
              key="dish-complete-overlay"
              data-testid="dish-complete-overlay"
              role="dialog"
              aria-label={`${recipe.title} complete`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
              className="absolute inset-0 z-30 flex items-center justify-center p-3.5 sm:p-6"
              style={{
                background: 'var(--neon-overlay-scrim)',
                backdropFilter: 'blur(10px) saturate(1.15)',
                WebkitBackdropFilter: 'blur(10px) saturate(1.15)',
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.36, ease: [0.23, 1, 0.32, 1] }}
                className="sticky top-[18dvh] bottom-[max(112px,24dvh)] my-auto flex w-full max-w-[480px] flex-col items-center overflow-hidden rounded-[22px] border px-6 py-7 text-center sm:rounded-[24px] sm:px-8 sm:py-8 lg:top-[22dvh] lg:bottom-[22dvh]"
                style={{
                  backgroundColor: 'var(--neon-complete-bg)',
                  borderColor: 'var(--neon-complete-border)',
                  boxShadow: 'var(--neon-complete-shadow)',
                }}
              >
                <YesChefNeonSign className="relative z-10" />
                <div
                  className="relative z-10 mt-1 text-[16px] leading-snug font-bold sm:text-[18px]"
                  style={{ color: 'var(--neon-complete-ink)', textWrap: 'balance' }}
                >
                  {recipe.title} is {doneVerb}.
                </div>
                <p
                  className="relative z-10 m-0 mt-1.5 text-[12.5px] font-medium sm:text-[13px]"
                  style={{ color: 'var(--neon-complete-ink-2)' }}
                >
                  100% flow · +50 completion bonus · {progress.pts} total points
                </p>

                <div className="relative z-10 mt-5 flex w-full flex-wrap items-center justify-center gap-2.5 sm:mt-6 sm:gap-3">
                  <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-[13px] font-bold transition-all hover:opacity-85 active:scale-[0.97] sm:text-[13.5px]"
                    style={{
                      background: 'var(--neon-reset-bg)',
                      borderColor: 'var(--neon-reset-border)',
                      color: 'var(--neon-reset-ink)',
                    }}
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={onNextRecipe}
                    className="group inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 px-6 py-2.5 text-[13px] font-bold transition-transform hover:scale-[1.02] active:scale-[0.97] sm:text-[13.5px]"
                    style={{
                      background: 'var(--neon-next-bg)',
                      color: 'var(--neon-next-ink)',
                      boxShadow: 'var(--neon-next-shadow)',
                    }}
                  >
                    <span>Next Recipe</span>
                    <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </article>

      {/* === TAPCOOK VISUAL INGREDIENTS + PHASED DIRECTIONS === */}
      {(() => {
        const enriched = enrichRecipe(recipe);
        const ingSections = buildIngredientSections(recipe.lines, ratio);
        const allParsedItems = ingSections.flatMap(s => s.items);
        const steps = recipe.steps && recipe.steps.length > 0 ? recipe.steps : recipe.cells.map(c => c.label);
        const fontSizes = [15, 17, 19.5, 22];
        const dirFontSize = fontSizes[dirFontIdx] || 17;

        // Group steps into TapCook phases: PREP, COOK, SERVE
        const phases: Array<{ name: string; mins: number; steps: Array<{ text: string; globalIdx: number }> }> = [];
        if (steps.length <= 2) {
          phases.push({
            name: kind === 'drink' ? 'MIX & SERVE' : 'COOK & SERVE',
            mins: enriched.timeMinutes,
            steps: steps.map((text, idx) => ({ text, globalIdx: idx })),
          });
        } else {
          const prepEnd = Math.max(1, Math.floor(steps.length * 0.35));
          const serveStart = Math.max(prepEnd + 1, steps.length - 1);
          const prepMins = Math.max(5, Math.round(enriched.timeMinutes * 0.3));
          const serveMins = Math.max(3, Math.round(enriched.timeMinutes * 0.15));
          const cookMins = Math.max(5, enriched.timeMinutes - prepMins - serveMins);

          phases.push({
            name: 'PREP',
            mins: prepMins,
            steps: steps.slice(0, prepEnd).map((text, i) => ({ text, globalIdx: i })),
          });
          phases.push({
            name: kind === 'drink' ? 'SHAKE & BUILD' : 'COOK',
            mins: cookMins,
            steps: steps.slice(prepEnd, serveStart).map((text, i) => ({ text, globalIdx: prepEnd + i })),
          });
          phases.push({
            name: 'SERVE',
            mins: serveMins,
            steps: steps.slice(serveStart).map((text, i) => ({ text, globalIdx: serveStart + i })),
          });
        }

        // Map every direction step index to its owning flowchart cell(s) so ticking a cell
        // ticks its matching direction step(s), and tapping a direction step ticks its cell!
        const stepToCells = new Map<number, number[]>();
        if (recipe.cells.length > 0 && steps.length > 0) {
          recipe.cells.forEach((c, ci) => {
            const sIdx = typeof c.step === 'number' && c.step >= 0 && c.step < steps.length ? c.step : -1;
            if (sIdx >= 0) {
              const arr = stepToCells.get(sIdx) || [];
              arr.push(ci);
              stepToCells.set(sIdx, arr);
            }
          });
          // Assign any unreferenced step to the next cell whose step > sIdx (or the previous cell)
          for (let sIdx = 0; sIdx < steps.length; sIdx++) {
            if (stepToCells.has(sIdx)) continue;
            let owner = -1;
            for (let ci = 0; ci < recipe.cells.length; ci++) {
              const cs = recipe.cells[ci].step;
              if (typeof cs === 'number' && cs > sIdx) {
                owner = ci;
                break;
              }
            }
            if (owner === -1) owner = recipe.cells.length - 1;
            if (owner >= 0) stepToCells.set(sIdx, [owner]);
          }
        }

        const renderAdhdStep = (text: string, struck: boolean) => {
          const trimmed = text.trim();
          const arrowIdx = trimmed.indexOf('→');
          const mainText = arrowIdx >= 0 ? trimmed.slice(0, arrowIdx).trim() : trimmed;
          const doneCue = arrowIdx >= 0 ? trimmed.slice(arrowIdx).trim() : null;

          // Bold the opening action verb + highlight concrete time/temp anchors
          const m = mainText.match(/^([A-Za-zÀ-ÿ'-]+:?\s*)(.*)$/);
          const lead = m ? m[1] : '';
          const body = m ? m[2] : mainText;
          const timeTempRe = /(\b\d+(?:[–-]\d+)?(?:\.\d+)?\s*(?:min(?:utes?)?|sec(?:onds?)?|hr|hours?|°[FC])\b|\b(?:high|medium-high|medium-low|medium|low)\s+(?:heat|flame)\b)/gi;
          const bodyParts = body.split(timeTempRe);

          return (
            <>
              {lead && <strong className="font-extrabold">{lead}</strong>}
              {bodyParts.map((part, idx) =>
                idx % 2 === 1 ? (
                  <strong
                    key={idx}
                    className="font-bold tabular-nums"
                    style={{ color: 'var(--ink)' }}
                  >
                    {part}
                  </strong>
                ) : (
                  <React.Fragment key={idx}>{part}</React.Fragment>
                ),
              )}
              {doneCue && (
                <span
                  className="ml-1.5 inline-block rounded-md px-1.5 py-0.5 text-[0.88em] font-bold"
                  style={{
                    background: 'var(--herb-soft)',
                    color: 'var(--herb-deep)',
                    textDecoration: struck ? 'line-through' : 'none',
                  }}
                >
                  {doneCue}
                </span>
              )}
            </>
          );
        };

        return (
          <section
            ref={directionsRef}
            className="mt-5 rounded-[22px] border p-4 md:mt-6 md:rounded-[26px] md:p-6 lg:mt-8 lg:p-8"
            style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
          >
            {/* Open-Cookbook 2-Column Spread on Oppo Find N5 Inner Square Display & Desktop:
                Sticky Scaled Ingredients on the left · Phased Directions on the right! */}
            <div
              className={
                isCook
                  ? 'grid grid-cols-1 gap-7 md:grid-cols-[minmax(255px,0.88fr)_minmax(340px,1.22fr)] md:items-start md:gap-6 lg:gap-8'
                  : 'space-y-6'
              }
            >
            {/* TapCook Visual Ingredients (hidden in Shop mode — the checklist above already lists them) */}
            {isCook && (
            <div className="space-y-4 md:sticky md:top-[64px] md:max-h-[calc(100dvh-150px)] md:overflow-y-auto md:pr-1.5 lg:top-6 lg:max-h-[calc(100dvh-64px)]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="m-0 text-[21px] font-extrabold tracking-[-0.025em] sm:text-[24px]" style={{ color: 'var(--ink)' }}>
                  Ingredients
                </h2>
                <span className="text-[12.5px]" style={{ color: 'var(--ink-3)' }}>
                  {allParsedItems.length} items · {displayServ} {unitWord}
                  {kind === 'food' && displayServ % 2 === 0
                    ? ` (2 ppl × ${displayServ / 2} ${displayServ / 2 === 1 ? 'meal' : 'meals'})`
                    : ''}
                </span>
              </div>

              {/* Clean Separated & Grouped Scaled Ingredient List */}
              <div className="space-y-5">
                {ingSections.map((section, sIdx) => (
                  <div key={`ing-sec-${sIdx}`}>
                    {section.title && (
                      <div
                        className="mb-2 text-[11px] font-extrabold tracking-[0.09em] uppercase"
                        style={{ color: 'var(--ink-3)' }}
                      >
                        {section.title}
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-2">
                      {section.items.map((item, i) => {
                        const subKey = canonicalName(item.name) || item.name.toLowerCase().trim();
                        const activeSub = substitutions?.[subKey];
                        const defaultHint = !activeSub ? getDefaultIngredientHint(`${item.name} ${item.note}`, smartDefaults) : null;
                        const noteWithDefault = [item.note, defaultHint && !item.note.toLowerCase().includes(defaultHint.split(' ')[0]) ? defaultHint : null]
                          .filter(Boolean)
                          .join(' · ');
                        return (
                          <div
                            key={`ing-row-${sIdx}-${i}`}
                            className="flex min-h-[68px] items-center gap-3 rounded-2xl border px-3.5 py-2.5"
                            style={{
                              borderColor: activeSub ? 'var(--herb-border)' : 'var(--hairline)',
                              background: activeSub ? 'color-mix(in srgb, var(--herb-soft) 45%, transparent)' : 'transparent',
                            }}
                          >
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                              style={{ background: 'color-mix(in srgb, var(--ink) 5%, transparent)' }}
                            >
                              <IngredientStudioIcon ingredient={item.iconHint} size={34} />
                            </div>
                            <div className="min-w-0 flex-1 leading-snug">
                              <div className="text-[15.5px] font-semibold" style={{ color: 'var(--ink)' }}>
                                {item.name}
                              </div>
                              {activeSub ? (
                                <div className="mt-0.5 text-[12.5px] font-semibold" style={{ color: 'var(--herb-deep)' }}>
                                  → Using {activeSub}
                                </div>
                              ) : (
                                noteWithDefault && (
                                  <div className="mt-0.5 line-clamp-2 text-[13px]" style={{ color: 'var(--ink-3)' }}>
                                    {noteWithDefault}
                                  </div>
                                )
                              )}
                            </div>
                            <div className="flex shrink-0 flex-col items-end gap-1">
                              <span
                                className={`text-right whitespace-nowrap tabular-nums ${
                                  item.isQualitative ? 'text-[12.5px] font-medium italic' : 'text-[15.5px] font-bold'
                                }`}
                                style={{ color: item.isQualitative ? 'var(--ink-3)' : 'var(--ink)' }}
                              >
                                {item.amount === '—' ? '' : item.isQualitative ? item.amount : item.amount.replace(/(\d) ([¼½¾⅓⅔⅛])/g, '$1$2')}
                              </span>
                              {onOpenSubstitutions && (
                                <button
                                  type="button"
                                  onClick={() => onOpenSubstitutions(item.name)}
                                  title={`See 3 substitution options for ${item.name}`}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-transform active:scale-95"
                                  style={{
                                    background: activeSub ? 'var(--herb-soft)' : 'var(--surface-raised)',
                                    borderColor: activeSub ? 'var(--herb-border)' : 'var(--hairline-strong)',
                                    color: activeSub ? 'var(--herb-deep)' : 'var(--ink-2)',
                                  }}
                                >
                                  <ArrowLeftRight className="h-2.5 w-2.5" />
                                  {activeSub ? 'Swapped' : 'Sub'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Right Column of Open-Cookbook Spread: Video + Phased Directions + CTA */}
            <div className="min-w-0 space-y-5">
            {/* Imported-from-video panel (embedded player + key moments + transcript) */}
            {recipe.source && <RecipeVideoPanel ref={videoRef} recipe={recipe} start={videoStart} onSeek={seekVideo} />}

            {/* TapCook Directions Header + A A A A Font-Size Switcher */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="m-0 text-[24px] font-extrabold tracking-[-0.025em]" style={{ color: 'var(--ink)' }}>
                    Directions
                  </h2>
                  <p className="mt-0.5 mb-0 text-[13px]" style={{ color: 'var(--ink-3)' }}>
                    {steps.length} {steps.length === 1 ? 'step' : 'steps'} · tap a step to mark it done
                  </p>
                </div>

                {/* Live A A A A Font-Size Pill Control */}
                <div
                  className="inline-flex items-center gap-1 rounded-full p-1"
                  style={{ background: 'var(--surface-muted)' }}
                  role="group"
                  aria-label="Direction text size"
                >
                  {[
                    { px: 12, label: 'Small text' },
                    { px: 14, label: 'Medium text' },
                    { px: 16, label: 'Large text' },
                    { px: 19, label: 'Extra large text' },
                  ].map(({ px, label }, idx) => {
                    const active = dirFontIdx === idx;
                    return (
                      <button
                        key={px}
                        type="button"
                        aria-label={label}
                        aria-pressed={active}
                        onClick={() => handleDirFontChange(idx)}
                        className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 font-bold transition-all"
                        style={{
                          fontSize: `${px}px`,
                          background: active ? 'var(--surface-raised)' : 'transparent',
                          color: active ? 'var(--ink)' : 'var(--ink-3)',
                          boxShadow: active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                        }}
                      >
                        A
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TapCook Phased Direction Cards */}
              <div className="space-y-4">
                {phases.map(phase => (
                  <div
                    key={phase.name}
                    className="rounded-[24px] p-5 sm:p-7"
                    style={{ background: 'var(--surface-muted)' }}
                  >
                    <div className="mb-5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="text-[12.5px] font-extrabold tracking-[0.09em] uppercase"
                          style={{ color: 'var(--ink)' }}
                        >
                          {phase.name}
                        </span>
                        {cooks === 2 && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold"
                            style={{
                              background:
                                phase.name === 'PREP'
                                  ? '#EFF6FF'
                                  : phase.name === 'SERVE'
                                    ? 'var(--herb-soft)'
                                    : '#FFF1F2',
                              borderColor:
                                phase.name === 'PREP'
                                  ? '#BFDBFE'
                                  : phase.name === 'SERVE'
                                    ? 'var(--herb-border)'
                                    : '#FECDD3',
                              color:
                                phase.name === 'PREP'
                                  ? '#1D4ED8'
                                  : phase.name === 'SERVE'
                                    ? 'var(--herb-deep)'
                                    : '#BE123C',
                            }}
                          >
                            {phase.name === 'SERVE' ? (
                              <>
                                <img src="/assets/chefs/chef-1.png" alt="" width={15} height={15} className="h-[15px] w-[15px] object-contain" />
                                <img src="/assets/chefs/chef-2.png" alt="" width={15} height={15} className="-ml-1 h-[15px] w-[15px] object-contain" />
                                <span>Together</span>
                              </>
                            ) : phase.name === 'PREP' ? (
                              <>
                                <img src="/assets/chefs/chef-2.png" alt="" width={15} height={15} className="h-[15px] w-[15px] object-contain" />
                                <span>Chef 2</span>
                              </>
                            ) : (
                              <>
                                <img src="/assets/chefs/chef-1.png" alt="" width={15} height={15} className="h-[15px] w-[15px] object-contain" />
                                <span>Chef 1</span>
                              </>
                            )}
                          </span>
                        )}
                      </div>
                      <span className="font-mono-num text-[13px] font-medium" style={{ color: 'var(--ink-3)' }}>
                        ~{fmtDuration(phase.mins)}
                      </span>
                    </div>

                    <div className="space-y-5">
                      {phase.steps.map(st => {
                        const linkedCells = stepToCells.get(st.globalIdx) || [];
                        const isChecked =
                          linkedCells.length > 0
                            ? linkedCells.every(ci => doneSet.has(ci))
                            : checkedSteps.has(st.globalIdx);
                        const stepTime = recipe.stepTimes?.[st.globalIdx];
                        return (
                          <div key={st.globalIdx} className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={e => {
                                if (linkedCells.length > 0) {
                                  // Toggle the first incomplete linked cell, or undo the last completed one
                                  const nextTodo = linkedCells.find(ci => !doneSet.has(ci));
                                  const targetCi = nextTodo !== undefined ? nextTodo : linkedCells[linkedCells.length - 1];
                                  onTapCell(targetCi, e.clientX, e.clientY);
                                  return;
                                }
                                setCheckedSteps(prev => {
                                  const next = new Set(prev);
                                  if (next.has(st.globalIdx)) next.delete(st.globalIdx);
                                  else next.add(st.globalIdx);
                                  return next;
                                });
                              }}
                              aria-pressed={isChecked}
                              className="flex min-w-0 flex-1 cursor-pointer items-start gap-4 border-0 bg-transparent p-0 text-left transition-opacity"
                              style={{ opacity: isChecked ? 0.45 : 1 }}
                            >
                              <span
                                className="font-mono-num mt-1 shrink-0 text-[13px] font-semibold"
                                style={{ color: isChecked ? 'var(--herb-deep)' : 'var(--ink-3)' }}
                              >
                                {isChecked ? '✓' : String(st.globalIdx + 1).padStart(2, '0')}
                              </span>
                              <p
                                className="m-0 leading-[1.58]"
                                style={{
                                  fontSize: `${dirFontSize}px`,
                                  color: 'var(--ink)',
                                  textDecoration: isChecked ? 'line-through' : 'none',
                                }}
                              >
                                {renderAdhdStep(st.text, isChecked)}
                              </p>
                            </button>
                            {stepTime != null && (
                              <button
                                type="button"
                                onClick={() => seekVideo(stepTime)}
                                aria-label={`Watch step ${st.globalIdx + 1} in the video at ${fmtTimestamp(stepTime)}`}
                                className="mt-0.5 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-semibold tabular-nums"
                                style={{ borderColor: 'var(--hairline-strong)', background: 'var(--surface-raised)', color: 'var(--ink)' }}
                              >
                                ▶ {fmtTimestamp(stepTime)}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TapCook Bottom Black Pill CTA: "I cooked it" */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setCookedBanner(true);
                  setCheckedSteps(new Set(steps.map((_, i) => i)));
                  onMarkCooked?.();
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-0 py-4 text-[16px] font-bold tracking-[-0.01em] transition-transform active:scale-[0.985]"
                style={{
                  background: cookedBanner ? 'var(--herb)' : 'var(--ink)',
                  color: 'var(--surface)',
                }}
              >
                <CheckCircle2 className="h-5 w-5" />
                <span>{cookedBanner ? 'Marked as cooked!' : 'I cooked it'}</span>
              </button>
            </div>
            </div>
            </div>
          </section>
        );
      })()}

      <OriginalCardModal
        recipe={recipe}
        open={cardImageOpen}
        onClose={() => setCardImageOpen(false)}
      />
    </motion.div>
  );
};
