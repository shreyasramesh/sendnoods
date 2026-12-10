import React from 'react';
import { Globe, Minus, Plus, Repeat, Shuffle, Snowflake, X, Zap } from 'lucide-react';
import type { Recipe } from '../types/recipe';
import { DayKey, DAYS, PlanSettings } from '../lib/planner';
import {
  getSlotTitle,
  type GlobalShortcutDefaults,
  type PreferenceScope,
  type ShortcutStore,
} from '../lib/shortcuts';
import { Button, Chip, PageFrame, PageHeader, Panel } from './ui';

interface PlanViewProps {
  settings: PlanSettings;
  onUpdateSettings: (patch: Partial<PlanSettings>) => void;
  onRebuildWeek: () => void;
  shortcutStore: ShortcutStore;
  bySlug: Record<string, Recipe>;
  onUpdateShortcutDefaults: (patch: Partial<GlobalShortcutDefaults>) => void;
  onAddGlobalShortcut: () => void;
  onRemoveShortcut: (slotId: string, scope: PreferenceScope, recipeSlug?: string) => void;
}

const EQUIPMENT_LIST = ['Stove', 'Oven', 'Air fryer', 'Pressure cooker', 'Blender', 'Slow cooker'];

const TIME_CAPS: Array<{ label: string; val: number | null }> = [
  { label: '30 min', val: 30 },
  { label: '45 min', val: 45 },
  { label: '1 hour', val: 60 },
  { label: 'Any', val: null },
];

const GLOBAL_ASSUMPTIONS: Array<{
  key: keyof GlobalShortcutDefaults;
  label: string;
  detail: string;
  frozen?: boolean;
}> = [
  {
    key: 'assumeStoreBoughtNoodlesPasta',
    label: 'Store-bought noodles, pasta & gnocchi',
    detail: 'Assume dried, fresh, or frozen noodles & pasta instead of making by hand.',
  },
  {
    key: 'assumeFrozenVeggies',
    label: 'Frozen veggies & veggie mixes',
    detail: 'Assume frozen peas, corn, spinach, florets, okra & mixed veggies where possible.',
    frozen: true,
  },
  {
    key: 'assumeReadyMadeWrappers',
    label: 'Ready-made wrappers & dosa/idli batter',
    detail: 'Skip kneading dumpling/gyoza wrappers and overnight batter fermentation.',
  },
  {
    key: 'assumeCannedBeans',
    label: 'Canned / pre-cooked beans & chickpeas',
    detail: 'Skip overnight soaking & pressure cooking for chole, rajma, and bean dishes.',
  },
  {
    key: 'assumeStoreBoughtSpiceMix',
    label: 'Store-bought spice mixtures & masalas',
    detail: 'Use ready blends (MTR, Everest, MDH) instead of roasting & grinding whole spices.',
  },
  {
    key: 'assumeJarredSauces',
    label: 'Jarred sauces, chutneys & ginger-garlic paste',
    detail: 'Use jarred pesto, marinara, chutneys, or frozen garlic/ginger cubes.',
  },
];

export const PlanView: React.FC<PlanViewProps> = ({
  settings,
  onUpdateSettings,
  onRebuildWeek,
  shortcutStore,
  bySlug,
  onUpdateShortcutDefaults,
  onAddGlobalShortcut,
  onRemoveShortcut,
}) => {
  const toggleDay = (listKey: 'cookingDays' | 'officeDays', day: DayKey) => {
    const cur = settings[listKey];
    const next = cur.includes(day) ? cur.filter(d => d !== day) : [...cur, day];
    onUpdateSettings({ [listKey]: next });
  };

  const toggleEquip = (eq: string) => {
    const cur = settings.equipment;
    const next = cur.includes(eq) ? cur.filter(e => e !== eq) : [...cur, eq];
    onUpdateSettings({ equipment: next });
  };

  const stepperBtn =
    'grid h-9 w-9 cursor-pointer place-items-center rounded-full border transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40';

  const savedGlobalEntries = Object.entries(shortcutStore.globalPrefs || {});
  const savedRecipeEntries = Object.entries(shortcutStore.recipeAlwaysPrefs || {}).flatMap(([slug, map]) =>
    Object.entries(map).map(([slotId, pref]) => ({ slug, slotId, pref }))
  );

  return (
    <PageFrame>
      <PageHeader
        title="Plan"
        subtitle={`Defaults used every time a week is generated · Inner Richmond SF (${settings.zip})`}
        actions={
          <Button variant="primary" onClick={onRebuildWeek}>
            <Shuffle className="h-4 w-4" />
            Rebuild this week
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4">
        <Panel title="Cooking for">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Fewer people"
              disabled={settings.people <= 1}
              onClick={() => onUpdateSettings({ people: Math.max(1, settings.people - 1) })}
              className={stepperBtn}
              style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[96px] text-center text-[16px] font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
              {settings.people} {settings.people === 1 ? 'person' : 'people'}
            </span>
            <button
              type="button"
              aria-label="More people"
              disabled={settings.people >= 8}
              onClick={() => onUpdateSettings({ people: Math.min(8, settings.people + 1) })}
              className={stepperBtn}
              style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </Panel>

        <Panel title="Time cap for dinner">
          <div className="flex flex-wrap gap-2">
            {TIME_CAPS.map(opt => (
              <Chip
                key={opt.label}
                active={settings.maxTimeMinutes === opt.val}
                onClick={() => onUpdateSettings({ maxTimeMinutes: opt.val })}
              >
                {opt.label}
              </Chip>
            ))}
          </div>
        </Panel>

        <Panel
          title="Nights you're cooking"
          description={`${settings.cookingDays.length} dinners planned · Instacart order-by 2:00 PM on cooking days`}
        >
          <div className="flex flex-wrap gap-2">
            {DAYS.map(d => (
              <Chip key={d} active={settings.cookingDays.includes(d)} onClick={() => toggleDay('cookingDays', d)}>
                {d}
              </Chip>
            ))}
          </div>
        </Panel>

        <Panel
          title="Office days"
          description="The night before each office day gets a mild Work Meal — cook once, pack the rest for lunch."
        >
          <div className="flex flex-wrap gap-2">
            {DAYS.map(d => (
              <Chip key={d} active={settings.officeDays.includes(d)} onClick={() => toggleDay('officeDays', d)}>
                {d}
              </Chip>
            ))}
          </div>
        </Panel>

        <Panel title="What you can cook with" className="md:col-span-2">
          <div className="flex flex-wrap gap-2">
            {EQUIPMENT_LIST.map(eq => (
              <Chip key={eq} active={settings.equipment.includes(eq)} onClick={() => toggleEquip(eq)}>
                {eq}
              </Chip>
            ))}
          </div>
        </Panel>

        {/* Store-Bought, Frozen & Prep Shortcut Preferences */}
        <Panel
          title="Store-bought & frozen shortcuts"
          description="Default assumptions across all recipes. You can still override any recipe one-time, always for that recipe, or globally on any recipe card."
          className="md:col-span-2"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {GLOBAL_ASSUMPTIONS.map(item => {
                const on = shortcutStore.defaults[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onUpdateShortcutDefaults({ [item.key]: !on })}
                    className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors active:scale-[0.99]"
                    style={{
                      background: on
                        ? item.frozen
                          ? '#EFF6FF'
                          : 'var(--herb-soft)'
                        : 'var(--surface-raised)',
                      borderColor: on
                        ? item.frozen
                          ? '#BFDBFE'
                          : 'var(--herb-border)'
                        : 'var(--hairline-strong)',
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[13.5px] font-bold" style={{ color: 'var(--ink)' }}>
                        {item.frozen ? (
                          <Snowflake className="h-3.5 w-3.5 shrink-0" style={{ color: on ? '#1D4ED8' : 'var(--ink-3)' }} />
                        ) : (
                          <Zap className="h-3.5 w-3.5 shrink-0" style={{ color: on ? 'var(--herb-deep)' : 'var(--ink-3)' }} />
                        )}
                        <span>{item.label}</span>
                      </div>
                      <p className="mt-1 mb-0 text-[12px] leading-snug" style={{ color: 'var(--ink-3)' }}>
                        {item.detail}
                      </p>
                    </div>
                    <span
                      className="mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        background: on
                          ? item.frozen
                            ? '#1D4ED8'
                            : 'var(--herb-solid)'
                          : 'var(--surface-muted)',
                        color: on ? '#FFFFFF' : 'var(--ink-3)',
                      }}
                    >
                      {on ? 'Assumed' : 'Scratch'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Saved Specific Brand / Custom Rules */}
            <div className="border-t pt-4" style={{ borderColor: 'var(--hairline)' }}>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[13px] font-bold" style={{ color: 'var(--ink)' }}>
                    Saved brand &amp; custom rules ({savedGlobalEntries.length + savedRecipeEntries.length})
                  </div>
                  <div className="text-[12px]" style={{ color: 'var(--ink-3)' }}>
                    Specific noodle types, store-bought spice mixes, or frozen packs you chose to remember.
                  </div>
                </div>
                <Button variant="secondary" onClick={onAddGlobalShortcut}>
                  <Plus className="h-3.5 w-3.5" />
                  Add global rule
                </Button>
              </div>

              {savedGlobalEntries.length === 0 && savedRecipeEntries.length === 0 ? (
                <div
                  className="rounded-xl border border-dashed px-4 py-3 text-[12.5px]"
                  style={{ borderColor: 'var(--hairline-strong)', color: 'var(--ink-3)' }}
                >
                  No specific brand overrides saved yet — tap any shortcut pill on a recipe card (or click &ldquo;Add global rule&rdquo;) to lock in your favorite store-bought noodles, spice blend, or frozen veg pack.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {savedGlobalEntries.map(([slotId, pref]) => (
                    <div
                      key={`g-${slotId}`}
                      className="inline-flex items-center gap-2 rounded-full border py-1.5 pr-2 pl-3 text-[12.5px]"
                      style={{
                        background: 'var(--surface-raised)',
                        borderColor: 'var(--hairline-strong)',
                        color: 'var(--ink)',
                      }}
                    >
                      <Globe className="h-3 w-3 shrink-0" style={{ color: 'var(--herb-deep)' }} />
                      <span className="font-semibold">{getSlotTitle(slotId, pref)}:</span>
                      <span style={{ color: 'var(--ink-2)' }}>
                        {pref.mode === 'scratch' ? 'From scratch' : pref.choice}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveShortcut(slotId, 'all-always')}
                        aria-label={`Remove ${getSlotTitle(slotId, pref)} rule`}
                        className="grid h-5 w-5 cursor-pointer place-items-center rounded-full border-0 bg-transparent hover:bg-black/5"
                        style={{ color: 'var(--ink-3)' }}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {savedRecipeEntries.map(({ slug, slotId, pref }) => (
                    <div
                      key={`r-${slug}-${slotId}`}
                      className="inline-flex items-center gap-2 rounded-full border py-1.5 pr-2 pl-3 text-[12.5px]"
                      style={{
                        background: 'var(--surface-muted)',
                        borderColor: 'var(--hairline)',
                        color: 'var(--ink)',
                      }}
                    >
                      <Repeat className="h-3 w-3 shrink-0" style={{ color: 'var(--accent)' }} />
                      <span className="font-semibold">{bySlug[slug]?.title || slug}</span>
                      <span style={{ color: 'var(--ink-3)' }}>·</span>
                      <span style={{ color: 'var(--ink-2)' }}>
                        {getSlotTitle(slotId, pref)} → {pref.mode === 'scratch' ? 'Scratch' : pref.choice}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveShortcut(slotId, 'recipe-always', slug)}
                        aria-label={`Remove recipe rule for ${getSlotTitle(slotId, pref)}`}
                        className="grid h-5 w-5 cursor-pointer place-items-center rounded-full border-0 bg-transparent hover:bg-black/5"
                        style={{ color: 'var(--ink-3)' }}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </PageFrame>
  );
};
