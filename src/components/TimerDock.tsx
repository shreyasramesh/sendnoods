import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import type { ActiveTimer } from '../types/recipe';
import { fmtClock } from '../lib/scaling';
import { classifyAction, FoodIcon } from './Icons';

interface TimerDockProps {
  timers: ActiveTimer[];
  activeSlug?: string;
  onOpenRecipe?: (slug: string) => void;
  onToggle: (slug: string, cellIndex: number) => void;
  onToggleAll: () => void;
  onAdjust: (slug: string, cellIndex: number, deltaSec: number) => void;
  onReset: (slug: string, cellIndex: number) => void;
  onDone: (slug: string, cellIndex: number, e: React.MouseEvent) => void;
  onDismiss: (slug: string, cellIndex: number) => void;
}

const CIRC = 2 * Math.PI * 22;

export const TimerDock: React.FC<TimerDockProps> = ({
  timers,
  activeSlug,
  onOpenRecipe,
  onToggle,
  onToggleAll,
  onAdjust,
  onReset,
  onDone,
  onDismiss,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  // Sort by urgency: finished timers first, then lowest remaining running timer, then paused
  const sortedTimers = useMemo(() => {
    return [...timers].sort((a, b) => {
      if (a.finished !== b.finished) return a.finished ? -1 : 1;
      if (a.running !== b.running) return a.running ? -1 : 1;
      return a.remainingSec - b.remainingSec;
    });
  }, [timers]);

  if (sortedTimers.length === 0) return null;

  const isMulti = sortedTimers.length > 1;
  const finishedCount = sortedTimers.filter(t => t.finished).length;
  const runningCount = sortedTimers.filter(t => t.running && !t.finished).length;
  const nextTimer = sortedTimers[0];

  return (
    <aside
      aria-label="Active kitchen timers"
      className="pointer-events-none fixed right-3 left-3 bottom-[76px] z-50 flex flex-col gap-2 md:right-5 md:left-auto md:bottom-[80px] md:w-[376px] lg:right-6 lg:bottom-6 lg:w-[384px]"
    >
      {/* Multi-Timer Header / Dynamic Compact Strip when 2+ timers are active */}
      {isMulti && (
        <motion.div
          layout
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.95 }}
          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
          className="pointer-events-auto overflow-hidden rounded-2xl border"
          style={{
            background: 'var(--surface-raised)',
            borderColor: finishedCount > 0 ? 'var(--herb-border)' : 'var(--hairline-strong)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
            <button
              type="button"
              onClick={() => setCollapsed(c => !c)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left"
            >
              <span
                className="inline-flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-extrabold tabular-nums"
                style={{
                  background: finishedCount > 0 ? 'var(--herb-solid)' : 'var(--accent-soft)',
                  color: finishedCount > 0 ? 'var(--on-herb)' : 'var(--accent)',
                }}
              >
                <Timer className="h-3 w-3" />
                {sortedTimers.length}
              </span>
              <span className="truncate text-[13px] font-bold" style={{ color: 'var(--ink)' }}>
                {finishedCount > 0
                  ? `${finishedCount} timer${finishedCount > 1 ? 's' : ''} done!`
                  : `Next up · ${fmtClock(nextTimer.remainingSec)}`}
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              {sortedTimers.some(t => !t.finished) && (
                <button
                  type="button"
                  onClick={onToggleAll}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-transform active:scale-95"
                  style={{
                    background: 'var(--surface)',
                    borderColor: 'var(--hairline-strong)',
                    color: 'var(--ink-2)',
                  }}
                >
                  {runningCount > 0 ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {runningCount > 0 ? 'Pause all' : 'Resume all'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setCollapsed(c => !c)}
                aria-label={collapsed ? 'Expand timers' : 'Collapse timers'}
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border bg-transparent transition-transform active:scale-95"
                style={{ borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
              >
                {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Collapsed Live Mini-Pills Strip (zero vertical clutter when cooking!) */}
          {collapsed && (
            <div
              className="flex items-center gap-1.5 overflow-x-auto border-t px-3 py-2"
              style={{ borderColor: 'var(--hairline)', scrollbarWidth: 'none' }}
            >
              {sortedTimers.map(tm => {
                const key = `${tm.slug}:${tm.cellIndex}`;
                const urgent = !tm.finished && tm.running && tm.remainingSec <= 30;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={e => {
                      if (tm.finished) {
                        onDone(tm.slug, tm.cellIndex, e);
                      } else {
                        setCollapsed(false);
                      }
                    }}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-bold transition-transform active:scale-95"
                    style={{
                      background: tm.finished
                        ? 'var(--herb-solid)'
                        : urgent
                          ? 'var(--accent-solid)'
                          : tm.running
                            ? 'var(--surface)'
                            : 'var(--gold-soft)',
                      borderColor: tm.finished
                        ? 'var(--herb-solid)'
                        : urgent
                          ? 'var(--accent-solid)'
                          : tm.running
                            ? 'var(--hairline-strong)'
                            : 'var(--gold-border)',
                      color: tm.finished
                        ? 'var(--on-herb)'
                        : urgent
                          ? 'var(--on-accent)'
                          : tm.running
                            ? 'var(--ink)'
                            : 'var(--gold)',
                    }}
                  >
                    <span className="max-w-[100px] truncate">{tm.stepLabel}</span>
                    <span className="font-mono-num tabular-nums">
                      {tm.finished ? 'DONE ✓' : fmtClock(tm.remainingSec)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* Expanded Timer Cards (capped height on mobile so the cooking grid stays usable) */}
      {(!isMulti || !collapsed) && (
        <div
          className="pointer-events-auto flex max-h-[44dvh] flex-col gap-2 overflow-y-auto pr-0.5"
          style={{ scrollbarWidth: 'thin' }}
        >
          <AnimatePresence mode="popLayout">
            {sortedTimers.map(tm => {
              const key = `${tm.slug}:${tm.cellIndex}`;
              const frac = tm.totalSec > 0 ? Math.max(0, Math.min(1, tm.remainingSec / tm.totalSec)) : 0;
              const urgent = !tm.finished && tm.running && tm.remainingSec <= 30;
              const isOtherRecipe = activeSlug && activeSlug !== tm.slug;
              const ringColor = tm.finished
                ? 'var(--herb-solid)'
                : urgent
                  ? '#DC2626'
                  : tm.running
                    ? 'var(--accent)'
                    : 'var(--gold)';

              return (
                <motion.div
                  key={key}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.94 }}
                  transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                  className="flex items-center gap-3 rounded-2xl border px-3.5 py-3"
                  style={{
                    background: 'var(--surface-raised)',
                    color: 'var(--ink)',
                    borderColor: tm.finished
                      ? 'var(--herb-border)'
                      : urgent
                        ? 'var(--accent)'
                        : 'var(--hairline-strong)',
                    boxShadow: tm.finished
                      ? '0 0 0 2px var(--herb-soft), var(--shadow-card)'
                      : 'var(--shadow-card)',
                  }}
                >
                  {/* Tap Ring directly to Pause / Resume (or Complete if finished) */}
                  <button
                    type="button"
                    onClick={e => (tm.finished ? onDone(tm.slug, tm.cellIndex, e) : onToggle(tm.slug, tm.cellIndex))}
                    title={tm.finished ? 'Mark step done' : tm.running ? 'Pause timer' : 'Resume timer'}
                    className="relative h-14 w-14 shrink-0 cursor-pointer border-0 bg-transparent p-0 transition-transform active:scale-95"
                  >
                    <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
                      <circle cx="28" cy="28" r="22" fill="none" stroke="var(--surface-muted)" strokeWidth="4.5" />
                      <circle
                        cx="28"
                        cy="28"
                        r="22"
                        fill="none"
                        stroke={ringColor}
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeDasharray={CIRC}
                        strokeDashoffset={CIRC * (1 - frac)}
                        style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.2s ease' }}
                      />
                    </svg>
                    <div className="font-mono-num absolute inset-0 flex flex-col items-center justify-center leading-none">
                      <span
                        className="text-[12.5px] font-extrabold tabular-nums"
                        style={{ color: tm.finished ? 'var(--herb-deep)' : urgent ? '#DC2626' : 'var(--ink)' }}
                      >
                        {tm.finished ? 'DONE' : fmtClock(tm.remainingSec)}
                      </span>
                      {!tm.finished && !tm.running && (
                        <span className="mt-0.5 text-[8.5px] font-bold tracking-wider uppercase" style={{ color: 'var(--gold)' }}>
                          PAUSED
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="mb-0.5 flex items-center justify-between gap-1.5">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <FoodIcon name={classifyAction(tm.stepLabel)} className="h-4 w-4 shrink-0" />
                        <div className="font-display truncate text-[14.5px] font-bold">{tm.stepLabel}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDismiss(tm.slug, tm.cellIndex)}
                        aria-label={`Dismiss ${tm.stepLabel} timer`}
                        className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent transition-opacity hover:opacity-70"
                        style={{ color: 'var(--ink-3)' }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mb-2 flex items-center gap-1.5 text-[11.5px]" style={{ color: 'var(--ink-3)' }}>
                      <span className="truncate">{tm.recipeTitle}</span>
                      {isOtherRecipe && onOpenRecipe && (
                        <button
                          type="button"
                          onClick={() => onOpenRecipe(tm.slug)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded-full border-0 bg-transparent p-0 text-[11px] font-bold underline"
                          style={{ color: 'var(--accent)' }}
                        >
                          Open
                          <ExternalLink className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {!tm.finished && (
                        <button
                          type="button"
                          onClick={() => onToggle(tm.slug, tm.cellIndex)}
                          className="inline-flex min-h-[28px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-bold whitespace-nowrap transition-transform active:scale-95"
                          style={{
                            background: tm.running ? 'var(--surface)' : 'var(--ink)',
                            borderColor: tm.running ? 'var(--hairline-strong)' : 'var(--ink)',
                            color: tm.running ? 'var(--ink)' : 'var(--bg)',
                          }}
                        >
                          {tm.running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                          {tm.running ? 'Pause' : 'Resume'}
                        </button>
                      )}
                      {!tm.finished && tm.remainingSec > 60 && (
                        <button
                          type="button"
                          onClick={() => onAdjust(tm.slug, tm.cellIndex, -60)}
                          className="font-mono-num min-h-[28px] shrink-0 cursor-pointer rounded-lg border px-1.5 text-[11px] font-bold whitespace-nowrap transition-transform active:scale-95"
                          style={{ background: 'var(--surface)', borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
                        >
                          -1m
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onAdjust(tm.slug, tm.cellIndex, 60)}
                        className="font-mono-num min-h-[28px] shrink-0 cursor-pointer rounded-lg border px-1.5 text-[11px] font-bold whitespace-nowrap transition-transform active:scale-95"
                        style={{ background: 'var(--surface)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
                      >
                        +1m
                      </button>
                      <button
                        type="button"
                        onClick={() => onReset(tm.slug, tm.cellIndex)}
                        title="Reset timer"
                        aria-label="Reset timer"
                        className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-lg border transition-transform active:scale-95"
                        style={{ background: 'var(--surface)', borderColor: 'var(--hairline-strong)', color: 'var(--ink-3)' }}
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={e => onDone(tm.slug, tm.cellIndex, e)}
                        className="ml-auto inline-flex min-h-[28px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-bold whitespace-nowrap transition-transform active:scale-95"
                        style={{ background: 'var(--herb-solid)', borderColor: 'var(--herb-solid)', color: 'var(--on-herb)' }}
                      >
                        <Check className="h-3 w-3" />
                        Done
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </aside>
  );
};
