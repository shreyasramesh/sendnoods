import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Globe,
  Plus,
  Repeat,
  RotateCcw,
  ShoppingBag,
  Snowflake,
  Sparkles,
  UtensilsCrossed,
  X,
  Zap,
} from 'lucide-react';
import {
  slugifyCustomSlot,
  type PreferenceScope,
  type ResolvedShortcut,
  type ShortcutPreference,
} from '../lib/shortcuts';

interface ShortcutModalProps {
  /** Selected detected shortcut to configure, or 'custom' to create a new custom preference, or null when closed */
  target: ResolvedShortcut | 'custom' | null;
  recipeTitle?: string | null;
  onSave: (slotId: string, pref: ShortcutPreference | null, scope: PreferenceScope) => void;
  onClose: () => void;
}

export const ShortcutModal: React.FC<ShortcutModalProps> = ({
  target,
  recipeTitle,
  onSave,
  onClose,
}) => {
  const isCreateCustom = target === 'custom';
  const resolved = target && target !== 'custom' ? target : null;
  const showScopePicker = Boolean(recipeTitle);

  const [scope, setScope] = useState<PreferenceScope>('recipe-always');
  const [customTarget, setCustomTarget] = useState('');
  const [customChoice, setCustomChoice] = useState('');

  useEffect(() => {
    if (!target) return;
    if (resolved) {
      setScope(resolved.source === 'default' ? (showScopePicker ? 'all-always' : 'all-always') : resolved.source);
      const isPreset = resolved.opportunity.presets.some(p => p.label === resolved.choice);
      setCustomChoice(!isPreset && resolved.mode === 'shortcut' ? resolved.choice : '');
      setCustomTarget(resolved.opportunity.title);
    } else {
      setScope(showScopePicker ? 'recipe-always' : 'all-always');
      setCustomTarget('');
      setCustomChoice('');
    }
  }, [target, resolved, showScopePicker]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  const effectiveScope: PreferenceScope = showScopePicker ? scope : 'all-always';

  const handleSaveCustomChoice = (e: React.FormEvent) => {
    e.preventDefault();
    const choice = customChoice.trim();
    if (!choice) return;
    if (isCreateCustom) {
      const insteadOf = customTarget.trim();
      if (!insteadOf) return;
      const slotId = slugifyCustomSlot(insteadOf);
      onSave(
        slotId,
        {
          mode: 'shortcut',
          choice,
          targetLabel: insteadOf,
          category: 'custom',
        },
        effectiveScope
      );
      onClose();
      return;
    }
    if (resolved) {
      onSave(
        resolved.opportunity.id,
        {
          mode: 'shortcut',
          choice,
          targetLabel: resolved.isCustom ? resolved.opportunity.title : undefined,
          category: resolved.opportunity.category,
        },
        effectiveScope
      );
      onClose();
    }
  };

  const isFrozenSlot = Boolean(resolved?.opportunity.isFrozen);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isCreateCustom ? 'Add cooking shortcut preference' : `Shortcut for ${resolved?.opportunity.title}`}
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-[500px] overflow-y-auto rounded-t-[24px] border shadow-2xl sm:rounded-[24px]"
        style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 border-b px-5 pt-5 pb-4"
          style={{ borderColor: 'var(--hairline)' }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
              style={{
                background: isFrozenSlot ? '#EFF6FF' : 'var(--herb-soft)',
                borderColor: isFrozenSlot ? '#BFDBFE' : 'var(--herb-border)',
                color: isFrozenSlot ? '#1D4ED8' : 'var(--herb-deep)',
              }}
            >
              {isFrozenSlot ? (
                <Snowflake className="h-5 w-5" />
              ) : isCreateCustom ? (
                <Plus className="h-5 w-5" />
              ) : (
                <Zap className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <div
                className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.06em] uppercase"
                style={{ color: isFrozenSlot ? '#1D4ED8' : 'var(--herb-deep)' }}
              >
                <ShoppingBag className="h-3 w-3" />
                {isCreateCustom ? 'Custom preference' : 'Store-bought & frozen shortcut'}
              </div>
              <h2 className="m-0 truncate text-[17px] font-bold" style={{ color: 'var(--ink)' }}>
                {isCreateCustom ? 'Add a cooking shortcut' : resolved?.opportunity.title}
              </h2>
              {resolved && (
                <p className="m-0 truncate text-[12px]" style={{ color: 'var(--ink-3)' }}>
                  Instead of: {resolved.opportunity.scratchLabel} · saves ~{resolved.opportunity.minutesSaved}m
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcut settings"
            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border bg-transparent"
            style={{ borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3-Scope Selector */}
        {showScopePicker && (
          <div
            className="border-b px-4 py-3 sm:px-5"
            style={{ borderColor: 'var(--hairline)', background: 'var(--surface-muted)' }}
          >
            <div
              role="radiogroup"
              aria-label="Preference scope"
              className="grid grid-cols-3 gap-1 rounded-2xl border p-1"
              style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
            >
              {(
                [
                  { id: 'one-time' as const, label: 'One time', sub: 'This cook', Icon: Clock },
                  { id: 'recipe-always' as const, label: 'This recipe', sub: 'Always', Icon: Repeat },
                  { id: 'all-always' as const, label: 'All recipes', sub: 'Always', Icon: Globe },
                ] as const
              ).map(({ id, label, sub, Icon }) => {
                const active = scope === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setScope(id)}
                    className="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-0 px-2 py-2 text-center transition-colors"
                    style={{
                      background: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--bg)' : 'var(--ink-2)',
                    }}
                  >
                    <span className="flex items-center gap-1 text-[12px] leading-tight font-bold">
                      <Icon className="h-3 w-3 shrink-0" />
                      <span>{label}</span>
                    </span>
                    <span
                      className="text-[10.5px] leading-tight"
                      style={{ color: active ? 'rgba(255,255,255,0.72)' : 'var(--ink-3)' }}
                    >
                      {sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="space-y-3 p-4 sm:p-5">
          {isCreateCustom ? (
            <form onSubmit={handleSaveCustomChoice} className="space-y-3.5">
              <div>
                <label className="mb-1.5 block text-[12px] font-bold" style={{ color: 'var(--ink-2)' }}>
                  Instead of making / using
                </label>
                <input
                  type="text"
                  autoFocus
                  value={customTarget}
                  onChange={e => setCustomTarget(e.target.value)}
                  placeholder="e.g. spice mix, fresh noodles, ginger-garlic, chutney…"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-[14px] outline-none"
                  style={{
                    background: 'var(--surface-raised)',
                    borderColor: 'var(--hairline-strong)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-bold" style={{ color: 'var(--ink-2)' }}>
                  Use this store-bought / frozen option
                </label>
                <input
                  type="text"
                  value={customChoice}
                  onChange={e => setCustomChoice(e.target.value)}
                  placeholder="e.g. Everest Pav Bhaji Masala, Ching's Hakka Noodles, Frozen Peas…"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-[14px] outline-none"
                  style={{
                    background: 'var(--surface-raised)',
                    borderColor: 'var(--hairline-strong)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[
                  { t: 'spice mix', c: 'Everest Garam Masala' },
                  { t: 'noodles', c: "Ching's Hakka Noodles" },
                  { t: 'mixed veggies', c: "TJ's Frozen Mixed Veggies" },
                  { t: 'ginger-garlic', c: 'Dorot Frozen Garlic & Ginger Cubes' },
                ].map(ex => (
                  <button
                    key={ex.t}
                    type="button"
                    onClick={() => {
                      setCustomTarget(ex.t);
                      setCustomChoice(ex.c);
                    }}
                    className="cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-semibold"
                    style={{
                      background: 'var(--surface-muted)',
                      borderColor: 'var(--hairline)',
                      color: 'var(--ink-2)',
                    }}
                  >
                    {ex.t} → {ex.c}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={!customTarget.trim() || !customChoice.trim()}
                className="w-full cursor-pointer rounded-full border-0 py-3 text-[14px] font-bold transition-transform active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45"
                style={{ background: 'var(--ink)', color: 'var(--bg)' }}
              >
                Save preference
              </button>
            </form>
          ) : (
            resolved && (
              <>
                {/* Preset Store-Bought / Frozen Options */}
                <div className="space-y-2">
                  {resolved.opportunity.presets.map((preset, idx) => {
                    const isSelected = resolved.mode === 'shortcut' && resolved.choice === preset.label;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          onSave(
                            resolved.opportunity.id,
                            {
                              mode: 'shortcut',
                              choice: preset.label,
                              targetLabel: resolved.isCustom ? resolved.opportunity.title : undefined,
                              category: resolved.opportunity.category,
                            },
                            effectiveScope
                          );
                          onClose();
                        }}
                        aria-pressed={isSelected}
                        className="flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-3 text-left transition-all active:scale-[0.99]"
                        style={{
                          background: isSelected ? 'var(--herb-soft)' : 'var(--surface-raised)',
                          borderColor: isSelected ? 'var(--herb-solid)' : 'var(--hairline-strong)',
                          boxShadow: isSelected ? '0 0 0 1px var(--herb-solid)' : 'none',
                        }}
                      >
                        <span
                          className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors"
                          style={{
                            borderColor: isSelected ? 'var(--herb-solid)' : 'var(--hairline-strong)',
                            background: isSelected ? 'var(--herb-solid)' : 'transparent',
                            color: 'var(--on-herb)',
                          }}
                        >
                          {isSelected && <Check className="h-3 w-3" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[14px] font-bold" style={{ color: 'var(--ink)' }}>
                              {preset.label}
                            </span>
                            {(preset.badge || idx === 0) && (
                              <span
                                className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10.5px] font-bold"
                                style={{
                                  background: preset.badge === 'Frozen' ? '#EFF6FF' : 'var(--accent-soft)',
                                  color: preset.badge === 'Frozen' ? '#1D4ED8' : 'var(--accent)',
                                }}
                              >
                                {preset.badge === 'Frozen' ? (
                                  <Snowflake className="h-2.5 w-2.5" />
                                ) : (
                                  <Sparkles className="h-2.5 w-2.5" />
                                )}
                                {preset.badge || 'Recommended'}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 mb-0 text-[12.5px] leading-snug" style={{ color: 'var(--ink-3)' }}>
                            {preset.note}
                          </p>
                        </div>
                      </button>
                    );
                  })}

                  {/* Make from Scratch / Use Fresh Option */}
                  <button
                    type="button"
                    onClick={() => {
                      onSave(
                        resolved.opportunity.id,
                        {
                          mode: 'scratch',
                          choice: resolved.opportunity.scratchLabel,
                          targetLabel: resolved.isCustom ? resolved.opportunity.title : undefined,
                          category: resolved.opportunity.category,
                        },
                        effectiveScope
                      );
                      onClose();
                    }}
                    aria-pressed={resolved.mode === 'scratch'}
                    className="flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-3 text-left transition-all active:scale-[0.99]"
                    style={{
                      background: resolved.mode === 'scratch' ? 'var(--surface-muted)' : 'var(--surface-raised)',
                      borderColor: resolved.mode === 'scratch' ? 'var(--ink)' : 'var(--hairline-strong)',
                    }}
                  >
                    <span
                      className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors"
                      style={{
                        borderColor: resolved.mode === 'scratch' ? 'var(--ink)' : 'var(--hairline-strong)',
                        background: resolved.mode === 'scratch' ? 'var(--ink)' : 'transparent',
                        color: 'var(--bg)',
                      }}
                    >
                      {resolved.mode === 'scratch' && <Check className="h-3 w-3" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[14px] font-bold" style={{ color: 'var(--ink)' }}>
                        <UtensilsCrossed className="h-3.5 w-3.5" style={{ color: 'var(--ink-2)' }} />
                        <span>Make from scratch / use fresh</span>
                      </div>
                      <p className="mt-0.5 mb-0 text-[12.5px] leading-snug" style={{ color: 'var(--ink-3)' }}>
                        {resolved.opportunity.scratchLabel}
                      </p>
                    </div>
                  </button>
                </div>

                {/* Custom Specific Brand / Type Input */}
                <form
                  onSubmit={handleSaveCustomChoice}
                  className="rounded-2xl border p-3"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--hairline)' }}
                >
                  <label className="mb-1.5 block text-[11.5px] font-bold tracking-[0.04em] uppercase" style={{ color: 'var(--ink-2)' }}>
                    Or specify your exact brand / type
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customChoice}
                      onChange={e => setCustomChoice(e.target.value)}
                      placeholder={`e.g. specific ${resolved.opportunity.title.toLowerCase()} brand or frozen pack…`}
                      className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-[13.5px] outline-none"
                      style={{
                        background: 'var(--surface)',
                        borderColor: 'var(--hairline-strong)',
                        color: 'var(--ink)',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={!customChoice.trim()}
                      className="shrink-0 cursor-pointer rounded-xl border-0 px-3.5 py-2 text-[13px] font-bold transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
                      style={{ background: 'var(--ink)', color: 'var(--bg)' }}
                    >
                      Use
                    </button>
                  </div>
                </form>
              </>
            )
          )}
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between gap-2 border-t px-5 py-3"
          style={{ borderColor: 'var(--hairline)', background: 'var(--surface-muted)' }}
        >
          {resolved && resolved.source !== 'default' ? (
            <button
              type="button"
              onClick={() => {
                onSave(resolved.opportunity.id, null, effectiveScope);
                onClose();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent p-0 text-[12.5px] font-semibold"
              style={{ color: 'var(--ink-2)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {resolved.isCustom ? 'Remove custom rule' : 'Reset to default'}
            </button>
          ) : (
            <span className="text-[12px]" style={{ color: 'var(--ink-3)' }}>
              {showScopePicker
                ? effectiveScope === 'one-time'
                  ? 'Just for this cook — clears when finished or reset'
                  : effectiveScope === 'recipe-always'
                    ? 'Saved permanently for this recipe'
                    : 'Saved globally across all recipes & groceries'
                : 'Applies globally across all recipes & groceries'}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto cursor-pointer rounded-full border px-4 py-1.5 text-[13px] font-semibold"
            style={{ background: 'var(--surface)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
