import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarCheck,
  Check,
  Clock,
  Copy,
  Flame,
  Heart,
  Info,
  RotateCcw,
  Share2,
  ShoppingBasket,
  Sparkles,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import type { Recipe } from '../types/recipe';
import {
  buildSwipeDeck,
  computeWeekSlotTargets,
  enrichRecipe,
  getWeekDateLabel,
  isOfficeFriendlyMeal,
  organizeWeekFromMatches,
  type DayKey,
  type PlanSettings,
  type WeekPlan,
} from '../lib/planner';
import { DishImage } from './DishImage';
import { fmtDuration } from '../lib/scaling';
import {
  buildPartnerLink,
  createSwipeSession,
  dealMoreSwipeCards,
  fetchSwipeSession,
  getMutualMatches,
  loadLastSwipeSessionRef,
  loadSavedPartnerNames,
  markSwipeCommitted,
  recordSwipeVote,
  saveLastSwipeSessionRef,
  savePartnerNames,
  type CoupleSwipeSession,
  type PartnerKey,
  type SwipeVote,
} from '../lib/swipe';
import { getIsoWeekForOffset } from '../lib/routes';
import { NeonWordplaySign } from './CategoryNeonIcons';
import { Button, PageFrame } from './ui';
import { sound } from '../lib/audio';

interface SwipeViewProps {
  recipes: Recipe[];
  bySlug: Record<string, Recipe>;
  settings: PlanSettings;
  onUpdateOfficeDays?: (days: DayKey[]) => void;
  sessionId: string | null;
  partner: PartnerKey | null;
  onOpenSession: (sessionId: string, partner: PartnerKey) => void;
  onSaveOrganizedWeek: (plan: WeekPlan, addToCart: boolean) => void;
  onBackHome: () => void;
  onToast: (msg: string) => void;
}

const WEEKDAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const WEEKENDS: DayKey[] = ['Sat', 'Sun'];

function defaultWeekOffsetForToday(): number {
  // On Sunday (0), default to upcoming Mon–Sun week (offset 1); Mon–Sat default to this week (0)
  return new Date().getDay() === 0 ? 1 : 0;
}

/* ---------------- Interactive Draggable Tinder Card ---------------- */

const SwipeDeckCard: React.FC<{
  recipe: Recipe;
  isTop: boolean;
  depth: number;
  onCommitSwipe: (vote: SwipeVote) => void;
  onPeek: () => void;
}> = ({ recipe, isTop, depth, onCommitSwipe, onPeek }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const yumOpacity = useTransform(x, [28, 105], [0, 1]);
  const passOpacity = useTransform(x, [-105, -28], [1, 0]);
  const craveOpacity = useTransform(y, [-110, -32], [1, 0]);

  const enriched = useMemo(() => enrichRecipe(recipe), [recipe]);
  const workSafe = useMemo(() => isOfficeFriendlyMeal(recipe), [recipe]);
  const category = recipe.collections[0] || 'Main';

  const handleDragEnd = (_: unknown, info: { offset: { x: number; y: number }; velocity: { x: number; y: number } }) => {
    if (info.offset.x > 95 || info.velocity.x > 480) {
      onCommitSwipe('yes');
    } else if (info.offset.x < -95 || info.velocity.x < -480) {
      onCommitSwipe('no');
    } else if (info.offset.y < -95 || info.velocity.y < -520) {
      onCommitSwipe('super');
    }
  };

  return (
    <motion.div
      style={
        isTop
          ? { x, y, rotate, zIndex: 20 - depth }
          : { zIndex: 20 - depth }
      }
      initial={false}
      animate={{
        scale: isTop ? 1 : Math.max(0.92, 1 - depth * 0.04),
        y: isTop ? 0 : depth * 12,
        opacity: depth > 2 ? 0 : 1 - depth * 0.14,
      }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      drag={isTop}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.85}
      onDragEnd={isTop ? handleDragEnd : undefined}
      className={`absolute inset-0 overflow-hidden rounded-[24px] border select-none ${
        isTop ? 'cursor-grab touch-none active:cursor-grabbing' : 'pointer-events-none'
      }`}
      whileTap={isTop ? { scale: 0.995 } : undefined}
    >
      {/* Full-Bleed Continuous One-Line Dish Artwork on Charcoal */}
      <div className="relative h-full w-full" style={{ background: '#141114' }}>
        <div className="flex h-full w-full items-center justify-center px-6 pt-12 pb-36">
          <DishImage recipe={recipe} darkSurface eager={isTop} />
        </div>

        {/* Smooth Bottom & Top Scrims for Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{ background: 'linear-gradient(180deg, rgba(10,8,10,0.62) 0%, transparent 100%)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[54%]"
          style={{
            background:
              'linear-gradient(0deg, rgba(10,8,10,0.92) 0%, rgba(10,8,10,0.68) 54%, rgba(10,8,10,0) 100%)',
          }}
        />

        {/* Live Drag Stamps: YUM / PASS / CRAVE */}
        {isTop && (
          <>
            <motion.div
              style={{ opacity: yumOpacity }}
              className="pointer-events-none absolute top-14 left-5 -rotate-12 rounded-xl border-[3px] px-3.5 py-1 text-[24px] font-black tracking-[0.08em] uppercase"
            >
              <span className="neon-green-text" style={{ borderColor: '#22F28B' }}>
                YUM
              </span>
            </motion.div>
            <motion.div
              style={{ opacity: passOpacity }}
              className="pointer-events-none absolute top-14 right-5 rotate-12 rounded-xl border-[3px] px-3.5 py-1 text-[24px] font-black tracking-[0.08em] uppercase"
            >
              <span className="neon-pink-text" style={{ borderColor: '#FF2E88' }}>
                PASS
              </span>
            </motion.div>
            <motion.div
              style={{ opacity: craveOpacity }}
              className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 rounded-xl border-[3px] px-3.5 py-1 text-[22px] font-black tracking-[0.08em] uppercase"
            >
              <span className="neon-cyan-text" style={{ borderColor: '#00E5D4' }}>
                ★ CRAVE
              </span>
            </motion.div>
          </>
        )}

        {/* Top Badges */}
        <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-black/65 px-3 py-1 text-[11.5px] font-bold text-white backdrop-blur-md">
              {category}
            </span>
            {workSafe && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-md"
                style={{ background: 'rgba(0, 229, 212, 0.22)', color: '#B8FFFA', border: '1px solid rgba(0, 229, 212, 0.45)' }}
              >
                <Briefcase className="h-3 w-3" />
                Work Meal
              </span>
            )}
          </div>
          <span className="font-mono-num inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11.5px] font-bold text-white backdrop-blur-md">
            <Clock className="h-3 w-3" />
            {fmtDuration(enriched.timeMinutes)}
          </span>
        </div>

        {/* Bottom Recipe Details */}
        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white">
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-[22px] leading-[1.12] font-extrabold tracking-[-0.025em] text-white sm:text-[26px]">
              {recipe.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] font-medium text-white/80">
              <span>{enriched.difficulty}</span>
              <span>·</span>
              <span>{enriched.weight === 'heavy' ? 'Hearty Lunch' : enriched.weight === 'light' ? 'Light Dinner' : 'Lunch or Dinner'}</span>
              <span>·</span>
              <span className="font-mono-num">${enriched.costPerServing.toFixed(2)}/serv</span>
              {enriched.cleanFat !== 'None' && (
                <>
                  <span>·</span>
                  <span>{enriched.cleanFat}</span>
                </>
              )}
            </div>
            {(recipe.sourceText || recipe.summary) && (
              <p className="mt-1 mb-0 truncate text-[11.5px] text-white/65">
                Source: {(recipe.sourceText || recipe.summary || '').replace(/https?:\/\/\S+/g, '').trim()}
              </p>
            )}
          </div>

          <button
            type="button"
            onPointerDown={e => e.stopPropagation()}
            onClick={e => {
              e.stopPropagation();
              onPeek();
            }}
            aria-label="Peek ingredients"
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
          >
            <Info className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

/* ---------------- Main SwipeView Component ---------------- */

export const SwipeView: React.FC<SwipeViewProps> = ({
  recipes,
  bySlug,
  settings,
  onUpdateOfficeDays,
  sessionId,
  partner,
  onOpenSession,
  onSaveOrganizedWeek,
  onBackHome,
  onToast,
}) => {
  const savedNames = useMemo(() => loadSavedPartnerNames(), []);
  const [nameA, setNameA] = useState(savedNames.a);
  const [nameB, setNameB] = useState(savedNames.b);
  const [setupWeekOffset, setSetupWeekOffset] = useState<number>(() => defaultWeekOffsetForToday());
  const [setupOfficeDays, setSetupOfficeDays] = useState<DayKey[]>(settings.officeDays);
  const [creating, setCreating] = useState(false);

  const [session, setSession] = useState<CoupleSwipeSession | null>(null);
  const [loadingSession, setLoadingSession] = useState(false);
  const [sessionMissing, setSessionMissing] = useState(false);
  const [tab, setTab] = useState<'swipe' | 'organize'>('swipe');
  const [matchBanner, setMatchBanner] = useState<{ title: string; slug: string } | null>(null);
  const [peekRecipe, setPeekRecipe] = useState<Recipe | null>(null);
  const [copiedKey, setCopiedKey] = useState<'a' | 'b' | null>(null);
  const [extraTieBreakers, setExtraTieBreakers] = useState<Set<string>>(new Set());
  const [addToCartOnSave, setAddToCartOnSave] = useState(true);
  const [swapPick, setSwapPick] = useState<{ day: DayKey; slot: 'lunch' | 'dinner' } | null>(null);
  const [customPlan, setCustomPlan] = useState<WeekPlan | null>(null);

  const historyRef = useRef<string[]>([]);
  const activePartner: PartnerKey = partner || 'a';
  const otherPartner: PartnerKey = activePartner === 'a' ? 'b' : 'a';
  const lastSessionRef = useMemo(() => loadLastSwipeSessionRef(), [sessionId]);

  useEffect(() => {
    setSetupOfficeDays(settings.officeDays);
  }, [settings.officeDays]);

  // Load session whenever sessionId changes + poll every 4s while active
  useEffect(() => {
    if (!sessionId) {
      setSession(null);
      setSessionMissing(false);
      return;
    }
    let cancelled = false;
    setLoadingSession(true);
    setSessionMissing(false);

    const load = async (initial = false) => {
      const data = await fetchSwipeSession(sessionId);
      if (cancelled) return;
      if (data) {
        setSession(data);
        setSessionMissing(false);
        saveLastSwipeSessionRef(data.id, activePartner);
      } else if (initial) {
        setSessionMissing(true);
      }
      if (initial) setLoadingSession(false);
    };

    void load(true);
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load(false);
    }, 4000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [sessionId, activePartner]);

  const effectiveSettings = useMemo<PlanSettings>(
    () => ({
      ...settings,
      officeDays: session ? session.officeDays : setupOfficeDays,
      cookingDays: session ? session.cookingDays : settings.cookingDays,
    }),
    [settings, session, setupOfficeDays]
  );

  const targets = useMemo(() => computeWeekSlotTargets(effectiveSettings), [effectiveSettings]);

  const { matches, superCraves, oneSided } = useMemo(
    () => (session ? getMutualMatches(session) : { matches: [], superCraves: new Set<string>(), oneSided: [] }),
    [session]
  );

  // Remaining unswiped cards for the current partner
  const remainingSlugs = useMemo(() => {
    if (!session) return [];
    const myVotes = session.votes[activePartner] || {};
    return session.deck.filter(slug => !myVotes[slug] && !!bySlug[slug]);
  }, [session, activePartner, bySlug]);

  const mySwipedCount = session ? Object.keys(session.votes[activePartner] || {}).length : 0;
  const partnerSwipedCount = session ? Object.keys(session.votes[otherPartner] || {}).length : 0;

  // Organizer auto-computed plan from mutual matches + any selected tie-breakers
  const combinedMatchSlugs = useMemo(
    () => [...matches, ...[...extraTieBreakers].filter(s => !matches.includes(s))],
    [matches, extraTieBreakers]
  );

  const organized = useMemo(() => {
    if (!session) return null;
    return organizeWeekFromMatches(
      combinedMatchSlugs,
      superCraves,
      recipes,
      effectiveSettings,
      session.weekOffset
    );
  }, [session, combinedMatchSlugs, superCraves, recipes, effectiveSettings]);

  // Reset custom swapped plan when underlying matches change
  useEffect(() => {
    if (organized) setCustomPlan(organized.plan);
  }, [organized]);

  const handleStartSession = async () => {
    if (creating) return;
    setCreating(true);
    savePartnerNames(nameA, nameB);
    if (onUpdateOfficeDays) onUpdateOfficeDays(setupOfficeDays);
    const deckSettings: PlanSettings = { ...settings, officeDays: setupOfficeDays };
    const deck = buildSwipeDeck(recipes, deckSettings, new Set(), 40);
    const isoWeek = getIsoWeekForOffset(setupWeekOffset);
    const weekLabel = getWeekDateLabel(setupWeekOffset);

    const { session: created } = await createSwipeSession({
      weekOffset: setupWeekOffset,
      weekLabel,
      weekPrefix: `w${isoWeek}`,
      partnerAName: nameA.trim() || 'Shrey',
      partnerBName: nameB.trim() || 'Lava',
      officeDays: setupOfficeDays,
      cookingDays: settings.cookingDays,
      deck,
    });
    setCreating(false);
    setSession(created);
    setTab('swipe');
    saveLastSwipeSessionRef(created.id, 'a');
    onOpenSession(created.id, 'a');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onToast('Deck ready — share the partner link to start matching!');
  };

  const handleVote = async (slug: string, vote: SwipeVote) => {
    if (!session) return;
    sound.tap();
    historyRef.current.push(slug);

    // Optimistic local state update
    const otherVote = session.votes[otherPartner]?.[slug];
    const isMatchNow = (vote === 'yes' || vote === 'super') && (otherVote === 'yes' || otherVote === 'super');
    setSession(prev =>
      prev
        ? {
            ...prev,
            votes: {
              ...prev.votes,
              [activePartner]: { ...prev.votes[activePartner], [slug]: vote },
            },
          }
        : prev
    );

    if (isMatchNow) {
      sound.dishComplete();
      const title = bySlug[slug]?.title || slug;
      setMatchBanner({ title, slug });
      window.setTimeout(() => setMatchBanner(cur => (cur?.slug === slug ? null : cur)), 3200);
    }

    const res = await recordSwipeVote(session.id, activePartner, slug, vote);
    if (res.session) setSession(res.session);
    if (res.isNewMatch && !isMatchNow) {
      sound.dishComplete();
      const title = bySlug[slug]?.title || slug;
      setMatchBanner({ title, slug });
      window.setTimeout(() => setMatchBanner(cur => (cur?.slug === slug ? null : cur)), 3200);
    }
  };

  const handleUndo = async () => {
    if (!session) return;
    const lastSlug = historyRef.current.pop();
    if (!lastSlug) return;
    sound.tap();
    setSession(prev => {
      if (!prev) return prev;
      const nextMine = { ...prev.votes[activePartner] };
      delete nextMine[lastSlug];
      return { ...prev, votes: { ...prev.votes, [activePartner]: nextMine } };
    });
    const res = await recordSwipeVote(session.id, activePartner, lastSlug, null);
    if (res.session) setSession(res.session);
  };

  const handleDealMore = async () => {
    if (!session) return;
    const existing = new Set(session.deck);
    const extra = buildSwipeDeck(recipes, effectiveSettings, existing, 15, `${Date.now()}`);
    if (!extra.length) {
      onToast('You have seen every eligible Lunch & Dinner main!');
      return;
    }
    const updated = await dealMoreSwipeCards(session.id, extra);
    if (updated) {
      setSession(updated);
      onToast(`Dealt ${extra.length} fresh Lunch & Dinner cards!`);
    }
  };

  const copyLink = async (who: PartnerKey) => {
    if (!session) return;
    const url = buildPartnerLink(session.id, who);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(who);
      onToast(`Copied ${session.partners[who].name}'s swipe link!`);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      onToast(url);
    }
  };

  const sharePartnerLink = async () => {
    if (!session) return;
    const url = buildPartnerLink(session.id, otherPartner);
    const shareTitle = `Swipe for ${session.weekLabel} · Send Noods`;
    const shareText = `Swipe right on what you want for lunches & dinners (${session.weekLabel})!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        return;
      } catch {
        // user cancelled or unsupported — fall back to copy
      }
    }
    void copyLink(otherPartner);
  };

  const handleTapOrganizeSlot = (day: DayKey, slot: 'lunch' | 'dinner') => {
    if (!customPlan) return;
    if (!swapPick) {
      setSwapPick({ day, slot });
      return;
    }
    if (swapPick.day === day && swapPick.slot === slot) {
      setSwapPick(null);
      return;
    }
    const nextDays = customPlan.days.map(d => ({
      ...d,
      slots: { ...d.slots, lunch: { ...d.slots.lunch }, dinner: { ...d.slots.dinner } },
    }));
    const aDay = nextDays.find(d => d.day === swapPick.day)!;
    const bDay = nextDays.find(d => d.day === day)!;
    const aSlug = aDay.slots[swapPick.slot].recipeSlug;
    const bSlug = bDay.slots[slot].recipeSlug;
    aDay.slots[swapPick.slot] = {
      type: swapPick.slot,
      recipeSlug: bSlug,
      status: bSlug ? 'planned' : 'eat-out',
      freeText: bSlug ? undefined : 'Flexible',
    };
    bDay.slots[slot] = {
      type: slot,
      recipeSlug: aSlug,
      status: aSlug ? 'planned' : 'eat-out',
      freeText: aSlug ? undefined : 'Flexible',
    };
    setCustomPlan({ ...customPlan, days: nextDays });
    setSwapPick(null);
    onToast('Swapped meal slots!');
  };

  const handleClearWeekendSlot = (day: DayKey, slot: 'lunch' | 'dinner') => {
    if (!customPlan) return;
    const nextDays = customPlan.days.map(d =>
      d.day === day
        ? {
            ...d,
            slots: {
              ...d.slots,
              [slot]: { type: slot, recipeSlug: null, status: 'eat-out' as const, freeText: 'Weekend flexible' },
            },
          }
        : d
    );
    setCustomPlan({ ...customPlan, days: nextDays });
  };

  const handleCommitWeek = async () => {
    if (!customPlan || !session) return;
    sound.dishComplete();
    await markSwipeCommitted(session.id);
    onSaveOrganizedWeek(customPlan, addToCartOnSave);
  };

  // Keyboard shortcuts while swiping (Left = Pass, Right = Yum, Up = Super-Crave, Z = Undo)
  useEffect(() => {
    if (!session || tab !== 'swipe' || peekRecipe) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const topSlug = remainingSlugs[0];
      if (e.key === 'ArrowRight' && topSlug) {
        e.preventDefault();
        void handleVote(topSlug, 'yes');
      } else if (e.key === 'ArrowLeft' && topSlug) {
        e.preventDefault();
        void handleVote(topSlug, 'no');
      } else if (e.key === 'ArrowUp' && topSlug) {
        e.preventDefault();
        void handleVote(topSlug, 'super');
      } else if ((e.key === 'z' || e.key === 'Z') && historyRef.current.length) {
        e.preventDefault();
        void handleUndo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, tab, peekRecipe, remainingSlugs]);

  /* ---------------- 1. Loading / Not Found ---------------- */
  if (sessionId && loadingSession && !session) {
    return (
      <PageFrame>
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
          <NeonWordplaySign
            size="md"
            top={{ text: 'swipe for', style: 'script', color: 'pink', tilt: '-rotate-6' }}
            bottom={{ text: 'NOODS', style: 'block', color: 'cyan' }}
          />
          <p className="m-0 text-[14px]" style={{ color: 'var(--ink-2)' }}>
            Loading your couple swipe deck…
          </p>
        </div>
      </PageFrame>
    );
  }

  /* ---------------- 2. Sunday Setup Screen ---------------- */
  if (!session || sessionMissing) {
    const setupTargets = computeWeekSlotTargets({ ...settings, officeDays: setupOfficeDays });
    return (
      <PageFrame>
        <div className="mx-auto max-w-[680px] space-y-6">
          <div className="flex items-center justify-between gap-3">
            <Button onClick={onBackHome}>
              <ArrowLeft className="h-4 w-4" />
              This week
            </Button>
            {lastSessionRef && (
              <Button onClick={() => onOpenSession(lastSessionRef.id, lastSessionRef.partner)}>
                <Heart className="h-4 w-4" style={{ color: '#FF2E88' }} />
                Resume last swipe
              </Button>
            )}
          </div>

          <section
            className="overflow-hidden rounded-[24px] border p-5 sm:p-8"
            style={{ background: 'var(--surface)', borderColor: 'var(--hairline)', boxShadow: 'var(--shadow-card)' }}
          >
            <div className="flex flex-col items-center text-center">
              <NeonWordplaySign
                size="lg"
                top={{ text: 'swipe for', style: 'script', color: 'pink', tilt: '-rotate-6' }}
                bottom={{ text: 'NOODS', style: 'block', color: 'cyan' }}
              />
              <h1 className="font-display mt-4 mb-1.5 text-[26px] font-extrabold tracking-[-0.03em] sm:text-[32px]" style={{ color: 'var(--ink)' }}>
                Sunday Couple Swipe
              </h1>
              <p className="m-0 max-w-[480px] text-[14px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                Get two unique links for the week. Swipe left or right on 40 Lunch &amp; Dinner mains — zero breakfasts, weekdays first — then auto-organize your week from mutual matches.
              </p>
              {sessionMissing && (
                <p className="mt-3 rounded-xl px-3.5 py-2 text-[13px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                  That swipe link wasn&apos;t found — start a fresh deck for the week below!
                </p>
              )}
            </div>

            <div className="mt-6 space-y-5">
              {/* Target Week */}
              <div>
                <div className="mb-2 text-[12px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--ink-3)' }}>
                  Which week are you planning?
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { offset: 1, label: 'Next week', sub: getWeekDateLabel(1) },
                    { offset: 0, label: 'This week', sub: getWeekDateLabel(0) },
                  ].map(opt => {
                    const active = setupWeekOffset === opt.offset;
                    return (
                      <button
                        key={opt.offset}
                        type="button"
                        onClick={() => setSetupWeekOffset(opt.offset)}
                        className="flex cursor-pointer flex-col items-start rounded-2xl border px-4 py-3 text-left transition-all active:scale-[0.98]"
                        style={{
                          background: active ? 'var(--ink)' : 'var(--surface-raised)',
                          borderColor: active ? 'var(--ink)' : 'var(--hairline-strong)',
                          color: active ? 'var(--bg)' : 'var(--ink)',
                        }}
                      >
                        <span className="text-[14px] font-bold">{opt.label}</span>
                        <span className="mt-0.5 text-[12px] opacity-75">{opt.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Partner Names */}
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--ink-3)' }}>
                    Partner 1
                  </span>
                  <input
                    type="text"
                    value={nameA}
                    onChange={e => setNameA(e.target.value)}
                    placeholder="Shrey"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-[14.5px] font-semibold outline-none"
                    style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--ink-3)' }}>
                    Partner 2
                  </span>
                  <input
                    type="text"
                    value={nameB}
                    onChange={e => setNameB(e.target.value)}
                    placeholder="Lava"
                    className="w-full rounded-xl border px-3.5 py-2.5 text-[14.5px] font-semibold outline-none"
                    style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
                  />
                </label>
              </div>

              {/* Office Plan Days */}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-[12px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--ink-3)' }}>
                    Office Days (mild Work Meal night before)
                  </span>
                  <span className="text-[11.5px] font-semibold" style={{ color: 'var(--ink-2)' }}>
                    {setupOfficeDays.length} office {setupOfficeDays.length === 1 ? 'day' : 'days'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map(d => {
                    const active = setupOfficeDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setSetupOfficeDays(prev =>
                            prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]
                          )
                        }
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-bold transition-all active:scale-95"
                        style={{
                          background: active ? 'var(--herb-soft)' : 'var(--surface-raised)',
                          borderColor: active ? 'var(--herb-border)' : 'var(--hairline-strong)',
                          color: active ? 'var(--herb-deep)' : 'var(--ink-2)',
                        }}
                      >
                        {active && <Briefcase className="h-3.5 w-3.5" />}
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slot Summary Strip */}
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-[12.5px]"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)', color: 'var(--ink-2)' }}
              >
                <span>
                  Target: <strong style={{ color: 'var(--ink)' }}>{setupTargets.totalWeekdayUnique} weekday meals</strong>{' '}
                  ({setupTargets.workMealDinners} Work Meals · {setupTargets.weekdayDinners} Dinners · {setupTargets.weekdayWfhLunches} WFH Lunches)
                </span>
                <span className="font-semibold" style={{ color: 'var(--ink-3)' }}>
                  0 breakfasts · Weekends optional
                </span>
              </div>

              <button
                type="button"
                disabled={creating}
                onClick={handleStartSession}
                className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 px-6 py-3.5 text-[15px] font-extrabold transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60"
                style={{
                  background: '#18181B',
                  color: '#FFFFFF',
                  boxShadow: '0 10px 26px -8px rgba(255, 46, 136, 0.42)',
                }}
              >
                <Flame className="h-4.5 w-4.5" style={{ color: '#FF2E88' }} />
                <span>{creating ? 'Dealing 40 Lunch & Dinner cards…' : 'Create Couple Deck & Get Links'}</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </section>
        </div>
      </PageFrame>
    );
  }

  /* ---------------- 3. Active Session (Swipe Deck + Sunday Organizer) ---------------- */
  const myName = session.partners[activePartner].name;
  const partnerName = session.partners[otherPartner].name;
  const topThree = remainingSlugs.slice(0, 3);
  const weekdayGoalMet = matches.length >= targets.totalWeekdayUnique;
  const isPartnerA = activePartner === 'a';

  return (
    <PageFrame className="space-y-4">
      {/* Loud & Clear Partner Identity Banner */}
      <div
        className="neon-plaque relative flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-[20px] border px-4 py-3.5 sm:px-6 sm:py-4"
        style={{
          borderColor: isPartnerA ? 'rgba(0, 229, 212, 0.5)' : 'rgba(255, 46, 136, 0.52)',
          boxShadow: isPartnerA
            ? '0 14px 32px -12px rgba(0, 0, 0, 0.72), 0 0 24px -8px rgba(0, 229, 212, 0.34)'
            : '0 14px 32px -12px rgba(0, 0, 0, 0.72), 0 0 24px -8px rgba(255, 46, 136, 0.36)',
        }}
      >
        <div
          aria-hidden="true"
          className="neon-wall-halo pointer-events-none absolute inset-0"
          style={{
            background: isPartnerA
              ? 'radial-gradient(48% 82% at 16% 50%, rgba(0, 229, 212, 0.24) 0%, transparent 74%)'
              : 'radial-gradient(48% 82% at 16% 50%, rgba(255, 46, 136, 0.26) 0%, transparent 74%)',
          }}
        />
        <div className="relative z-10 flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Back to Home"
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-transform hover:bg-white/15 active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span
                className={`font-neon-block neon-buzz text-[22px] leading-none tracking-[0.06em] uppercase sm:text-[28px] ${
                  isPartnerA ? 'neon-cyan-text' : 'neon-pink-text'
                }`}
              >
                {myName}&apos;s Turn
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-bold tracking-[0.04em] text-white/90 uppercase">
                {session.weekLabel}
              </span>
            </div>
            <div className="mt-1 text-[12px] font-medium text-white/75 sm:text-[12.5px]">
              Swiping as <strong className="text-white">{myName}</strong> ({mySwipedCount}/{session.deck.length}) ·{' '}
              {partnerName}: {partnerSwipedCount}/{session.deck.length} swiped
            </div>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2">
          {/* Switch Partner Pill (if they opened the other link) */}
          <button
            type="button"
            onClick={() => onOpenSession(session.id, otherPartner)}
            title={`Not ${myName}? Switch to ${partnerName}'s deck`}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 text-[12px] font-semibold text-white/90 transition-colors hover:bg-white/15"
          >
            Not {myName}? → {partnerName}
          </button>

          {/* Share / Copy Partner Link */}
          <button
            type="button"
            onClick={sharePartnerLink}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 text-[12px] font-bold text-white transition-transform hover:bg-white/15 active:scale-95"
          >
            {copiedKey === otherPartner ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>{copiedKey === otherPartner ? 'Copied!' : `Send ${partnerName}'s link`}</span>
          </button>

          {/* Matches / Organize Toggle */}
          <button
            type="button"
            onClick={() => setTab(t => (t === 'swipe' ? 'organize' : 'swipe'))}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3.5 text-[12.5px] font-bold transition-transform hover:scale-[1.02] active:scale-95"
            style={{
              background: '#FFFFFF',
              color: '#18181B',
              boxShadow: '0 0 18px rgba(255, 46, 136, 0.36)',
            }}
          >
            {tab === 'swipe' ? (
              <>
                <Heart className="h-3.5 w-3.5 fill-current" style={{ color: '#E1005E' }} />
                <span>
                  Matches ({matches.length}/{targets.totalWeekdayUnique})
                </span>
              </>
            ) : (
              <>
                <Flame className="h-3.5 w-3.5" style={{ color: '#E1005E' }} />
                <span>Back to Swiping</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Mutual Match Neon Toast */}
      <AnimatePresence>
        {matchBanner && (
          <motion.div
            key={matchBanner.slug}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="neon-plaque flex items-center justify-between gap-3 rounded-2xl border px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span className="font-neon-script neon-pink-text text-[22px] leading-none -rotate-2">
                it’s a match!
              </span>
              <span className="text-[13.5px] font-bold text-white">
                Both swiped ♥ on <span className="neon-cyan-text">{matchBanner.title}</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMatchBanner(null)}
              aria-label="Dismiss"
              className="cursor-pointer border-0 bg-transparent text-white/70"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {tab === 'swipe' ? (
        /* ---------------- SPLIT LOUNGE (md+: Deck Left | Live Match Board Right; <md: Pure 1-Hand Deck) ---------------- */
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(320px,1.08fr)_minmax(290px,0.92fr)] md:items-start">
          {/* Left: Interactive Tinder Deck */}
          <div className="mx-auto flex w-full max-w-[440px] flex-col items-center">
            <div className="relative h-[min(400px,50dvh)] w-full md:h-[min(430px,55dvh)] lg:h-[500px]">
              <AnimatePresence>
                {topThree.length > 0 ? (
                  [...topThree].reverse().map((slug, revIdx) => {
                    const depth = topThree.length - 1 - revIdx;
                    const r = bySlug[slug];
                    if (!r) return null;
                    return (
                      <SwipeDeckCard
                        key={slug}
                        recipe={r}
                        isTop={depth === 0}
                        depth={depth}
                        onCommitSwipe={v => void handleVote(slug, v)}
                        onPeek={() => setPeekRecipe(r)}
                      />
                    );
                  })
                ) : (
                  <div
                    className="flex h-full flex-col items-center justify-center rounded-[24px] border p-6 text-center"
                    style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
                  >
                    <NeonWordplaySign
                      size="md"
                      top={{ text: 'deck', style: 'script', color: 'pink', tilt: '-rotate-6' }}
                      bottom={{ text: 'CLEARED', style: 'block', color: 'cyan' }}
                    />
                    <h3 className="mt-4 mb-1 text-[19px] font-extrabold" style={{ color: 'var(--ink)' }}>
                      You swiped all {session.deck.length} cards!
                    </h3>
                    <p className="m-0 max-w-[300px] text-[13.5px]" style={{ color: 'var(--ink-2)' }}>
                      {matches.length} mutual {matches.length === 1 ? 'match' : 'matches'} so far ({partnerName} has swiped {partnerSwipedCount}/{session.deck.length}).
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                      <Button onClick={handleDealMore}>
                        <Sparkles className="h-4 w-4" />
                        Deal 15 more
                      </Button>
                      <Button variant="primary" onClick={() => setTab('organize')}>
                        <CalendarCheck className="h-4 w-4" />
                        Organize Week →
                      </Button>
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Tactile Bottom Thumb Controls */}
            {topThree.length > 0 && (
              <div className="mt-4 flex items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={historyRef.current.length === 0}
                  aria-label="Undo last swipe"
                  className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border transition-transform active:scale-90 disabled:opacity-35"
                  style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
                >
                  <RotateCcw className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleVote(topThree[0], 'no')}
                  aria-label="Pass"
                  className="grid h-14 w-14 cursor-pointer place-items-center rounded-full border-2 transition-transform hover:scale-105 active:scale-90"
                  style={{ background: 'var(--surface-raised)', borderColor: 'rgba(255, 46, 136, 0.45)', color: '#E1005E' }}
                >
                  <X className="h-6 w-6 stroke-[2.6]" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleVote(topThree[0], 'super')}
                  aria-label="Super Crave"
                  title="Super-Crave (priority match!)"
                  className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border-2 transition-transform hover:scale-105 active:scale-90"
                  style={{ background: 'var(--surface-raised)', borderColor: 'rgba(0, 180, 195, 0.45)', color: '#0091A1' }}
                >
                  <Star className="h-5 w-5 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleVote(topThree[0], 'yes')}
                  aria-label="Yum"
                  className="grid h-14 w-14 cursor-pointer place-items-center rounded-full border-2 transition-transform hover:scale-105 active:scale-90"
                  style={{ background: 'var(--surface-raised)', borderColor: 'rgba(22, 196, 114, 0.5)', color: '#009B50' }}
                >
                  <Heart className="h-6 w-6 fill-current" />
                </button>
              </div>
            )}

            <p className="mt-2.5 mb-0 text-[11.5px]" style={{ color: 'var(--ink-3)' }}>
              Swipe left to pass · right for yum · up for ★ super-crave
            </p>
          </div>

          {/* Right: Live Sunday Match Board (always visible on Oppo Find N5 Inner 800px & Desktop) */}
          <aside
            className="rounded-[22px] border p-4 sm:p-5"
            style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--accent)' }}>
                  Sunday Match Board
                </div>
                <h2 className="m-0 text-[19px] font-extrabold" style={{ color: 'var(--ink)' }}>
                  {matches.length} Mutual {matches.length === 1 ? 'Match' : 'Matches'}
                </h2>
              </div>
              <span
                className="font-mono-num rounded-full px-2.5 py-1 text-[11.5px] font-bold"
                style={{
                  background: weekdayGoalMet ? 'var(--herb-soft)' : 'var(--surface-muted)',
                  color: weekdayGoalMet ? 'var(--herb-deep)' : 'var(--ink-2)',
                }}
              >
                {Math.min(matches.length, targets.totalWeekdayUnique)}/{targets.totalWeekdayUnique} weekdays
              </span>
            </div>

            {/* Weekday Progress Bar */}
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full" style={{ background: 'var(--bg-subtle)' }}>
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{
                  width: `${Math.min(100, Math.round((matches.length / Math.max(1, targets.totalWeekdayUnique)) * 100))}%`,
                  background: 'var(--herb-solid)',
                }}
              />
            </div>

            {/* Both Partner Links */}
            <div
              className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[12px]"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
            >
              <span style={{ color: 'var(--ink-2)' }}>
                Invite <strong>{partnerName}</strong> to swipe on their phone:
              </span>
              <button
                type="button"
                onClick={() => void copyLink(otherPartner)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] font-bold"
                style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
              >
                <Copy className="h-3 w-3" />
                {copiedKey === otherPartner ? 'Copied' : 'Copy link'}
              </button>
            </div>

            {/* Live Matches List */}
            <div className="mt-4 max-h-[300px] space-y-2 overflow-y-auto pr-1">
              {matches.length === 0 ? (
                <div className="rounded-xl border border-dashed p-5 text-center text-[13px]" style={{ borderColor: 'var(--hairline-strong)', color: 'var(--ink-3)' }}>
                  No mutual matches yet — keep swiping! Matches appear here live as soon as both {session.partners.a.name} and {session.partners.b.name} swipe right.
                </div>
              ) : (
                matches.map(slug => {
                  const r = bySlug[slug];
                  if (!r) return null;
                  const isSuper = superCraves.has(slug);
                  const isWork = isOfficeFriendlyMeal(r);
                  return (
                    <div
                      key={slug}
                      className="flex items-center gap-2.5 rounded-xl border p-2"
                      style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline)' }}
                    >
                      <span
                        className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-lg border p-0.5"
                        style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
                      >
                        <DishImage recipe={r} alt="" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-bold" style={{ color: 'var(--ink)' }}>
                          {r.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]" style={{ color: 'var(--ink-3)' }}>
                          <span>{r.collections[0]}</span>
                          {isWork && (
                            <span className="font-semibold" style={{ color: 'var(--herb-deep)' }}>
                              · Work Meal
                            </span>
                          )}
                          {isSuper && <span style={{ color: '#0091A1' }}>· ★ Super-Crave</span>}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Button variant="primary" onClick={() => setTab('organize')} className="w-full">
                <CalendarCheck className="h-4 w-4" />
                Organize Week from Matches →
              </Button>
              {remainingSlugs.length < 10 && (
                <Button onClick={handleDealMore} className="w-full">
                  <Sparkles className="h-4 w-4" />
                  Deal 15 more cards
                </Button>
              )}
            </div>
          </aside>
        </div>
      ) : (
        /* ---------------- SUNDAY MATCH-TO-WEEK ORGANIZER ---------------- */
        <div className="space-y-5">
          <section
            className="rounded-[22px] border p-4 sm:p-6"
            style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11.5px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--accent)' }}>
                  Sunday Organizer · {session.weekLabel}
                </div>
                <h2 className="m-0 text-[22px] font-extrabold tracking-[-0.02em]" style={{ color: 'var(--ink)' }}>
                  Weekdays First · Zero Breakfasts
                </h2>
                <p className="mt-0.5 mb-0 text-[13px]" style={{ color: 'var(--ink-2)' }}>
                  Tap any two meals to swap them. Office-eve dinners automatically pair with next-day office lunches.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold" style={{ borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}>
                  <input
                    type="checkbox"
                    checked={addToCartOnSave}
                    onChange={e => setAddToCartOnSave(e.target.checked)}
                    className="h-4 w-4 accent-[#18181B]"
                  />
                  <ShoppingBasket className="h-3.5 w-3.5" />
                  Add to Grocery Cart
                </label>
                <Button variant="primary" onClick={handleCommitWeek}>
                  <CalendarCheck className="h-4 w-4" />
                  Save Week Plan
                </Button>
              </div>
            </div>

            {/* Tie-Breaker Tray if Weekday Slots Still Have Openings */}
            {organized && organized.weekdayFilled < organized.weekdayTarget && oneSided.length > 0 && (
              <div
                className="mt-4 rounded-2xl border p-3.5"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
              >
                <div className="text-[12.5px] font-bold" style={{ color: 'var(--ink)' }}>
                  Need {organized.weekdayTarget - organized.weekdayFilled} more for a full Mon–Fri week — add a partner&apos;s pick as tie-breaker?
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {oneSided.slice(0, 8).map(slug => {
                    const r = bySlug[slug];
                    if (!r) return null;
                    const active = extraTieBreakers.has(slug);
                    return (
                      <button
                        key={slug}
                        type="button"
                        onClick={() =>
                          setExtraTieBreakers(prev => {
                            const next = new Set(prev);
                            if (next.has(slug)) next.delete(slug);
                            else next.add(slug);
                            return next;
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-all"
                        style={{
                          background: active ? 'var(--herb-soft)' : 'var(--surface-raised)',
                          borderColor: active ? 'var(--herb-border)' : 'var(--hairline-strong)',
                          color: active ? 'var(--herb-deep)' : 'var(--ink)',
                        }}
                      >
                        {active ? <Check className="h-3 w-3" /> : <Heart className="h-3 w-3" />}
                        <span>{r.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Priority 1: Mon–Fri Weekdays */}
            {customPlan && (
              <>
                <div className="mt-5 mb-2.5 flex items-center justify-between">
                  <h3 className="m-0 text-[13px] font-extrabold tracking-[0.06em] uppercase" style={{ color: 'var(--ink)' }}>
                    Priority · Weekdays (Mon–Fri)
                  </h3>
                  {swapPick && (
                    <span className="text-[12px] font-semibold" style={{ color: 'var(--accent)' }}>
                      Tap another slot to swap with {swapPick.day} {swapPick.slot}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
                  {WEEKDAYS.map(dayKey => {
                    const d = customPlan.days.find(x => x.day === dayKey)!;
                    const isOffice = session.officeDays.includes(dayKey);
                    return (
                      <div
                        key={dayKey}
                        className="rounded-2xl border p-3"
                        style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline)' }}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-[14px] font-extrabold" style={{ color: 'var(--ink)' }}>
                            {dayKey}
                          </span>
                          {isOffice && (
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                              style={{ background: 'var(--herb-soft)', color: 'var(--herb-deep)' }}
                            >
                              <Briefcase className="h-2.5 w-2.5" />
                              Office
                            </span>
                          )}
                        </div>
                        {(['lunch', 'dinner'] as const).map(slotKey => {
                          const slot = d.slots[slotKey];
                          const r = slot.recipeSlug ? bySlug[slot.recipeSlug] : null;
                          const selected = swapPick?.day === dayKey && swapPick?.slot === slotKey;
                          return (
                            <button
                              key={slotKey}
                              type="button"
                              onClick={() => handleTapOrganizeSlot(dayKey, slotKey)}
                              className="mb-2 flex w-full cursor-pointer items-center gap-2 rounded-xl border p-2 text-left transition-all last:mb-0"
                              style={{
                                background: selected ? 'var(--accent-soft)' : 'var(--surface)',
                                borderColor: selected ? 'var(--accent)' : 'var(--hairline)',
                              }}
                            >
                              {r ? (
                                <span
                                  className="relative block h-9 w-9 shrink-0 overflow-hidden rounded-lg border p-0.5"
                                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
                                >
                                  <DishImage recipe={r} alt="" />
                                </span>
                              ) : (
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: 'var(--surface-muted)', color: 'var(--ink-3)' }}>
                                  <Utensils className="h-4 w-4" />
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="text-[10px] font-bold tracking-[0.05em] uppercase" style={{ color: 'var(--ink-3)' }}>
                                  {slotKey === 'lunch' && slot.isWorkMealLeftover ? 'Office Lunch (Leftover)' : slotKey}
                                </div>
                                <div className="truncate text-[12.5px] font-bold" style={{ color: r ? 'var(--ink)' : 'var(--ink-3)' }}>
                                  {r ? r.title : slot.freeText || 'Open slot'}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>

                {/* Priority 2: Optional Weekends (Sat–Sun) */}
                <div className="mt-6 mb-2.5 flex items-center justify-between">
                  <h3 className="m-0 text-[13px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--ink-3)' }}>
                    Lower Priority · Optional Weekends (Sat–Sun)
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {WEEKENDS.map(dayKey => {
                    const d = customPlan.days.find(x => x.day === dayKey)!;
                    return (
                      <div
                        key={dayKey}
                        className="rounded-2xl border p-3"
                        style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
                      >
                        <div className="mb-2 text-[14px] font-extrabold" style={{ color: 'var(--ink)' }}>
                          {dayKey}
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {(['lunch', 'dinner'] as const).map(slotKey => {
                            const slot = d.slots[slotKey];
                            const r = slot.recipeSlug ? bySlug[slot.recipeSlug] : null;
                            const selected = swapPick?.day === dayKey && swapPick?.slot === slotKey;
                            return (
                              <div
                                key={slotKey}
                                className="flex items-center gap-2 rounded-xl border p-2"
                                style={{
                                  background: selected ? 'var(--accent-soft)' : 'var(--surface)',
                                  borderColor: selected ? 'var(--accent)' : 'var(--hairline)',
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleTapOrganizeSlot(dayKey, slotKey)}
                                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left"
                                >
                                  {r && (
                                    <span
                                      className="relative block h-9 w-9 shrink-0 overflow-hidden rounded-lg border p-0.5"
                                      style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
                                    >
                                      <DishImage recipe={r} alt="" />
                                    </span>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[10px] font-bold tracking-[0.05em] uppercase" style={{ color: 'var(--ink-3)' }}>
                                      {slotKey}
                                    </div>
                                    <div className="truncate text-[12.5px] font-bold" style={{ color: r ? 'var(--ink)' : 'var(--ink-3)' }}>
                                      {r ? r.title : slot.freeText || 'Weekend flexible'}
                                    </div>
                                  </div>
                                </button>
                                {r && (
                                  <button
                                    type="button"
                                    onClick={() => handleClearWeekendSlot(dayKey, slotKey)}
                                    title="Leave flexible / eat out"
                                    className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
                                    style={{ color: 'var(--ink-3)' }}
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* Ingredient Peek Modal */}
      <AnimatePresence>
        {peekRecipe && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={e => {
              if (e.target === e.currentTarget) setPeekRecipe(null);
            }}
            className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center"
            style={{ background: 'var(--backdrop)' }}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              className="max-h-[76vh] w-full max-w-[460px] overflow-y-auto rounded-2xl border p-5"
              style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--accent)' }}>
                    {peekRecipe.collections.join(' · ')}
                  </div>
                  <h3 className="m-0 text-[20px] font-extrabold">{peekRecipe.title}</h3>
                  <div className="mt-0.5 text-[12.5px]" style={{ color: 'var(--ink-2)' }}>
                    {peekRecipe.serves}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPeekRecipe(null)}
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border"
                  style={{ borderColor: 'var(--hairline-strong)', background: 'var(--surface)', color: 'var(--ink)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4">
                <div className="mb-2 text-[11.5px] font-bold tracking-[0.06em] uppercase" style={{ color: 'var(--ink-3)' }}>
                  Ingredients
                </div>
                <ul className="m-0 list-disc space-y-1 pl-5 text-[13.5px]" style={{ color: 'var(--ink-2)' }}>
                  {peekRecipe.lines
                    .filter(l => !l.h)
                    .map((l, idx) => (
                      <li key={idx}>{l.t}</li>
                    ))}
                </ul>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageFrame>
  );
};
