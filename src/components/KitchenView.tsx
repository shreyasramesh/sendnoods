import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  Check,
  ChefHat,
  Loader2,
  Mic,
  MicOff,
  Pin,
  Plus,
  Refrigerator,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  AISLES,
  EVERYDAY_BASICS,
  FRIDGE_STAPLES,
  INDIAN_PANTRY_STAPLES,
  normalizePantryInput,
  pantryMatchForRecipe,
  type Aisle,
  type CatalogItem,
} from '../lib/ingredients';
import type { Recipe } from '../types/recipe';
import { parseVoicePantryItems, runAiRecipeSearch, type AiSearchResult, type ParsedPantryItem } from '../lib/aiSearch';
import { canUseVoice, startVoiceListening, stopVoiceListening } from '../lib/voice';
import { IngredientStudioIcon } from './IngredientStudioIcon';
import { AirbnbRecipeCard } from './AirbnbRecipeShelf';
import { NeonWordplaySign } from './CategoryNeonIcons';
import { Button, PageFrame, PageHeader, SelectPill } from './ui';

export interface PantryApplyPayload {
  key: string;
  name: string;
  aisle: Aisle;
  quantity: string;
  action: 'update' | 'add_permanent' | 'remove';
}

interface KitchenViewProps {
  catalog: CatalogItem[];
  recipes: Recipe[];
  inStock: (key: string) => boolean;
  kitchenQty: Record<string, string>;
  kitchenPermanent: Record<string, boolean>;
  onToggleStock: (key: string) => void;
  onSetQuantity: (key: string, qty: string) => void;
  onTogglePermanent: (key: string) => void;
  onSetMany: (keys: string[], stocked: boolean) => void;
  onAddItem: (name: string, aisle: Aisle, qty?: string, permanent?: boolean) => void;
  onApplyParsedItems: (items: PantryApplyPayload[]) => void;
  onOpenRecipe: (slug: string) => void;
  cartSlugs?: Set<string>;
  onToggleCart?: (slug: string) => void;
  substitutions?: Record<string, string>;
  onOpenSubstitutions?: (ingredient: string) => void;
}

type KitchenTab = 'pantry' | 'update' | 'cook' | 'catalog';

const QUICK_QTY_CHIPS = ['1', '2', '1/2 bag', '1 bunch', '1 lb', 'Plenty'];

export const KitchenView: React.FC<KitchenViewProps> = ({
  catalog,
  recipes,
  inStock,
  kitchenQty,
  kitchenPermanent,
  onToggleStock,
  onSetQuantity,
  onTogglePermanent,
  onSetMany,
  onAddItem,
  onApplyParsedItems,
  onOpenRecipe,
  cartSlugs,
  onToggleCart,
  substitutions,
  onOpenSubstitutions,
}) => {
  const [tab, setTab] = useState<KitchenTab>('pantry');
  const [query, setQuery] = useState('');
  const [selectedAisle, setSelectedAisle] = useState<Aisle | 'All'>('All');
  const [editingQtyKey, setEditingQtyKey] = useState<string | null>(null);
  const [editingQtyVal, setEditingQtyVal] = useState('');

  // Manual quick-add form
  const [addOpen, setAddOpen] = useState(false);
  const [addName, setAddName] = useState('');
  const [addQty, setAddQty] = useState('');
  const [addAisle, setAddAisle] = useState<Aisle>('Fruit & Veg');
  const [addPermanent, setAddPermanent] = useState(false);

  // Voice & text auto-detection state
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [detected, setDetected] = useState<ParsedPantryItem[]>([]);

  // Cook-from-pantry AI craving input
  const [pantryCraving, setPantryCraving] = useState('');
  const [aiPantryLoading, setAiPantryLoading] = useState(false);
  const [aiPantryError, setAiPantryError] = useState('');
  const [aiPantryRes, setAiPantryRes] = useState<AiSearchResult | null>(null);

  useEffect(() => {
    return () => stopVoiceListening();
  }, []);

  const catalogKeys = useMemo(() => new Set(catalog.map(c => c.key)), [catalog]);
  const stockedItems = useMemo(() => catalog.filter(c => inStock(c.key)), [catalog, inStock]);
  const stockedCount = stockedItems.length;

  const indianKeys = useMemo(() => INDIAN_PANTRY_STAPLES.filter(k => catalogKeys.has(k)), [catalogKeys]);
  const basicKeys = useMemo(() => EVERYDAY_BASICS.filter(k => catalogKeys.has(k)), [catalogKeys]);
  const fridgeItems = useMemo(() => {
    const byKey = new Map(catalog.map(c => [c.key, c]));
    return FRIDGE_STAPLES.map(k => byKey.get(k)).filter((x): x is CatalogItem => !!x);
  }, [catalog]);

  const indianStocked = indianKeys.filter(k => inStock(k)).length;
  const basicsStocked = basicKeys.filter(k => inStock(k)).length;

  const bySlug = useMemo(() => {
    const m: Record<string, Recipe> = {};
    recipes.forEach(r => {
      m[r.slug] = r;
    });
    return m;
  }, [recipes]);

  // Top recipes maximizing current pantry
  const bestPantryRecipes = useMemo(() => {
    return recipes
      .map(r => ({ recipe: r, match: pantryMatchForRecipe(r, inStock) }))
      .filter(x => x.match.total >= 3 && x.match.have >= 2)
      .sort((a, b) => {
        if (b.match.pct !== a.match.pct) return b.match.pct - a.match.pct;
        if (a.match.missing.length !== b.match.missing.length) return a.match.missing.length - b.match.missing.length;
        return b.match.have - a.match.have;
      })
      .slice(0, 24);
  }, [recipes, inStock]);

  const q = query.trim().toLowerCase();

  const visibleCatalog = useMemo(() => {
    const pool = tab === 'pantry' ? stockedItems : catalog;
    return pool.filter(c => {
      if (selectedAisle !== 'All' && c.aisle !== selectedAisle) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.key.includes(q)) return false;
      return true;
    });
  }, [tab, stockedItems, catalog, selectedAisle, q]);

  const groupedVisible = useMemo(() => {
    const m = new Map<Aisle, CatalogItem[]>();
    for (const c of visibleCatalog) {
      const arr = m.get(c.aisle) || [];
      arr.push(c);
      m.set(c.aisle, arr);
    }
    return AISLES.filter(a => m.has(a)).map(a => ({
      aisle: a,
      items: m.get(a)!.sort((x, y) => {
        const px = kitchenPermanent[x.key] ? 1 : 0;
        const py = kitchenPermanent[y.key] ? 1 : 0;
        if (py !== px) return py - px;
        return y.uses - x.uses || x.name.localeCompare(y.name);
      }),
    }));
  }, [visibleCatalog, kitchenPermanent]);

  const aisleCounts = useMemo(() => {
    const pool = tab === 'pantry' ? stockedItems : catalog;
    const m = new Map<Aisle, number>();
    for (const c of pool) m.set(c.aisle, (m.get(c.aisle) || 0) + 1);
    return AISLES.filter(a => m.has(a)).map(a => ({ aisle: a, count: m.get(a)! }));
  }, [tab, stockedItems, catalog]);

  // Voice handlers
  const handleDetectTranscript = async (textToParse: string) => {
    const clean = textToParse.trim();
    if (!clean) return;
    setParsing(true);
    setParseError('');
    try {
      const items = await parseVoicePantryItems(clean);
      setDetected(items);
      if (items.length === 0) setParseError('No pantry items detected — try listing ingredients with quantities.');
    } catch (e) {
      setParseError(e instanceof Error ? e.message : 'Could not parse pantry items.');
    } finally {
      setParsing(false);
    }
  };

  const handleToggleVoice = () => {
    if (listening) {
      stopVoiceListening();
      setListening(false);
      return;
    }
    setVoiceOpen(true);
    setParseError('');
    setListening(true);
    startVoiceListening({
      continuous: true,
      onPartial: txt => setTranscript(txt),
      onFinal: txt => {
        setTranscript(txt);
        if (txt.trim()) void handleDetectTranscript(txt);
      },
      onError: msg => setParseError(msg),
      onEnd: () => setListening(false),
    });
  };

  const handleApplyDetected = () => {
    const selected = detected.filter(d => d.selected && d.name.trim());
    if (!selected.length) return;
    const payload: PantryApplyPayload[] = selected.map(d => {
      const norm = normalizePantryInput(d.name);
      return {
        key: norm.key,
        name: norm.name,
        aisle: d.aisle || norm.aisle,
        quantity: d.quantity.trim(),
        action: d.action,
      };
    });
    onApplyParsedItems(payload);
    setDetected([]);
    setTranscript('');
    setVoiceOpen(false);
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim()) return;
    const norm = normalizePantryInput(addName);
    onAddItem(norm.name, addAisle || norm.aisle, addQty.trim(), addPermanent);
    setAddName('');
    setAddQty('');
    setAddPermanent(false);
    setAddOpen(false);
  };

  const handleRunPantryAi = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setAiPantryLoading(true);
    setAiPantryError('');
    try {
      const res = await runAiRecipeSearch({
        query:
          pantryCraving.trim() ||
          'Pick the best dinners and lunches I can make right now using as much of my current pantry as possible.',
        mode: 'pantry',
        recipes,
        inKitchen: inStock,
        pantryCatalog: catalog,
        kitchenQty,
        limit: 12,
      });
      setAiPantryRes(res);
    } catch (err) {
      setAiPantryError(err instanceof Error ? err.message : 'AI pantry search failed.');
    } finally {
      setAiPantryLoading(false);
    }
  };

  const selectedDetectedCount = detected.filter(d => d.selected).length;

  const renderItemCard = (item: CatalogItem, showQtyControls = true) => {
    const have = inStock(item.key);
    const qty = kitchenQty[item.key] || '';
    const isPermanent = !!kitchenPermanent[item.key];
    const isEditing = editingQtyKey === item.key;
    const activeSub = substitutions?.[item.key];

    return (
      <div
        key={item.key}
        className="flex items-center gap-3 rounded-2xl border p-3 transition-colors"
        style={{
          background: have ? 'color-mix(in srgb, var(--herb-soft) 52%, var(--surface))' : 'var(--surface-raised)',
          borderColor: have ? 'var(--herb-border)' : 'var(--hairline)',
        }}
      >
        {/* Tap icon + name to toggle in-stock */}
        <button
          type="button"
          onClick={() => onToggleStock(item.key)}
          aria-pressed={have}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left"
        >
          <div
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            style={{ background: 'color-mix(in srgb, var(--ink) 5%, transparent)' }}
          >
            <IngredientStudioIcon ingredient={item.name} size={32} />
            {have && (
              <span
                className="absolute -right-1 -bottom-1 grid h-4 w-4 place-items-center rounded-full border"
                style={{ background: 'var(--herb-solid)', borderColor: 'var(--surface)', color: 'var(--on-herb)' }}
              >
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[14.5px] font-bold" style={{ color: 'var(--ink)' }}>
                {item.name}
              </span>
              {isPermanent && (
                <Pin className="h-3 w-3 shrink-0" style={{ color: 'var(--accent)' }} />
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px]" style={{ color: 'var(--ink-3)' }}>
              {activeSub ? (
                <span className="font-semibold" style={{ color: 'var(--herb-deep)' }}>
                  → {activeSub}
                </span>
              ) : (
                <span>
                  {item.uses > 0 ? `In ${item.uses} recipe${item.uses === 1 ? '' : 's'}` : 'Custom pantry item'}
                </span>
              )}
            </div>
          </div>
        </button>

        {/* Quantity & Permanent controls */}
        {showQtyControls && (
          <div className="flex shrink-0 items-center gap-1">
            {isEditing ? (
              <form
                onSubmit={e => {
                  e.preventDefault();
                  onSetQuantity(item.key, editingQtyVal.trim());
                  setEditingQtyKey(null);
                }}
                className="flex items-center gap-1"
              >
                <input
                  type="text"
                  autoFocus
                  value={editingQtyVal}
                  onChange={e => setEditingQtyVal(e.target.value)}
                  onBlur={() => {
                    onSetQuantity(item.key, editingQtyVal.trim());
                    setEditingQtyKey(null);
                  }}
                  placeholder="e.g. 2 lbs"
                  className="w-[74px] rounded-lg border px-2 py-1 text-[12px] font-semibold outline-none"
                  style={{ background: 'var(--surface)', borderColor: 'var(--accent)', color: 'var(--ink)' }}
                />
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!have) onToggleStock(item.key);
                  setEditingQtyKey(item.key);
                  setEditingQtyVal(qty);
                }}
                title="Set quantity on hand"
                className="cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-bold transition-transform active:scale-95"
                style={{
                  background: qty ? 'var(--surface)' : 'transparent',
                  borderColor: qty ? 'var(--herb-border)' : 'var(--hairline-strong)',
                  color: qty ? 'var(--ink)' : 'var(--ink-3)',
                }}
              >
                {qty || '+ qty'}
              </button>
            )}
            {have && (
              <button
                type="button"
                onClick={() => onTogglePermanent(item.key)}
                title={isPermanent ? 'Pinned as permanent staple (click to unpin)' : 'Pin as permanent pantry staple'}
                aria-label="Toggle permanent staple"
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border bg-transparent transition-colors"
                style={{
                  borderColor: isPermanent ? 'var(--accent)' : 'var(--hairline)',
                  background: isPermanent ? 'var(--accent-soft)' : 'transparent',
                  color: isPermanent ? 'var(--accent)' : 'var(--ink-3)',
                }}
              >
                <Pin className="h-3 w-3" />
              </button>
            )}
            {onOpenSubstitutions && item.uses > 0 && (
              <button
                type="button"
                onClick={() => onOpenSubstitutions(item.name)}
                title={`Substitutions for ${item.name}`}
                className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border bg-transparent"
                style={{ borderColor: 'var(--hairline)', color: 'var(--ink-3)' }}
              >
                <ArrowLeftRight className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <PageFrame>
      <PageHeader
        title="Pantry"
        subtitle={`${stockedCount} items on hand · American/Western naming with zero duplicates · voice-ready.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => setVoiceOpen(o => !o)}>
              <Mic className="h-4 w-4" />
              Voice update
            </Button>
            <Button variant={addOpen ? 'secondary' : 'secondary'} onClick={() => setAddOpen(o => !o)}>
              <Plus className="h-4 w-4" />
              Add item
            </Button>
          </div>
        }
      />

      {/* Voice Auto-Detection Pantry Panel (speak or type -> normalized Western editable review list) */}
      <AnimatePresence>
        {voiceOpen && (
          <motion.section
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="space-y-4 rounded-[22px] border p-4 sm:p-5"
            style={{
              background: 'var(--surface)',
              borderColor: listening ? 'var(--accent)' : 'var(--hairline-strong)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[11px] font-extrabold tracking-[0.08em] uppercase" style={{ color: 'var(--accent)' }}>
                  <Mic className="h-3.5 w-3.5" />
                  Voice Pantry Detector
                </div>
                <h2 className="m-0 mt-0.5 text-[17px] font-extrabold" style={{ color: 'var(--ink)' }}>
                  Tell me what&apos;s in your fridge &amp; pantry right now
                </h2>
                <p className="m-0 mt-0.5 text-[12.5px]" style={{ color: 'var(--ink-2)' }}>
                  Try: “4 brinjals, 2 blocks of paneer, a bunch of dhania, half bag spinach, add smoked paprika permanently, out of curd.” Indian names automatically convert to Western names.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopVoiceListening();
                  setListening(false);
                  setVoiceOpen(false);
                }}
                aria-label="Close voice pantry panel"
                className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border bg-transparent"
                style={{ borderColor: 'var(--hairline-strong)', color: 'var(--ink-2)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mic + Live Editable Transcript */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
              <button
                type="button"
                onClick={handleToggleVoice}
                className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 px-5 text-[14px] font-bold transition-transform active:scale-95"
                style={{
                  background: listening ? 'var(--accent)' : 'var(--ink)',
                  color: listening ? '#FFFFFF' : 'var(--bg)',
                }}
              >
                {listening ? <MicOff className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
                <span>{listening ? 'Stop & detect' : canUseVoice() ? 'Start speaking' : 'Voice unavailable'}</span>
              </button>

              <textarea
                rows={2}
                value={transcript}
                onChange={e => setTranscript(e.target.value)}
                placeholder="Live voice transcript appears here — or type/paste items directly…"
                className="min-w-0 flex-1 resize-none rounded-2xl border px-3.5 py-2.5 text-[14px] outline-none"
                style={{
                  background: 'var(--surface-raised)',
                  borderColor: 'var(--hairline-strong)',
                  color: 'var(--ink)',
                }}
              />

              <button
                type="button"
                disabled={parsing || !transcript.trim()}
                onClick={() => void handleDetectTranscript(transcript)}
                className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border px-4 text-[13.5px] font-bold transition-transform active:scale-95 disabled:opacity-45"
                style={{
                  background: 'var(--herb-solid)',
                  borderColor: 'var(--herb-solid)',
                  color: 'var(--on-herb)',
                }}
              >
                {parsing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>Detect items</span>
              </button>
            </div>

            {parseError && (
              <div className="rounded-xl border px-3.5 py-2 text-[13px] font-medium" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                {parseError}
              </div>
            )}

            {/* Detected Selectable & Modifiable Pantry Items List (with Images + Quantities + Permanent/Update/Out toggle) */}
            {detected.length > 0 && (
              <div className="space-y-3 border-t pt-3.5" style={{ borderColor: 'var(--hairline)' }}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[13.5px] font-bold" style={{ color: 'var(--ink)' }}>
                    Detected {detected.length} {detected.length === 1 ? 'item' : 'items'} — review, edit, or uncheck before saving
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDetected(prev => prev.map(item => ({ ...item, selected: selectedDetectedCount < prev.length })))
                      }
                      className="cursor-pointer border-0 bg-transparent p-0 text-[12px] font-semibold underline"
                      style={{ color: 'var(--ink-2)' }}
                    >
                      {selectedDetectedCount === detected.length ? 'Unselect all' : 'Select all'}
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyDetected}
                      disabled={selectedDetectedCount === 0}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-4 py-2 text-[13px] font-bold transition-transform active:scale-95 disabled:opacity-45"
                      style={{ background: 'var(--ink)', color: 'var(--bg)' }}
                    >
                      <Check className="h-4 w-4" />
                      Apply {selectedDetectedCount} to pantry
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {detected.map(item => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center gap-2.5 rounded-2xl border p-2.5 transition-opacity"
                      style={{
                        background: item.selected ? 'var(--surface-raised)' : 'var(--surface-muted)',
                        borderColor: item.selected ? 'var(--hairline-strong)' : 'var(--hairline)',
                        opacity: item.selected ? 1 : 0.55,
                      }}
                    >
                      {/* Checkbox */}
                      <button
                        type="button"
                        onClick={() =>
                          setDetected(prev =>
                            prev.map(x => (x.id === item.id ? { ...x, selected: !x.selected } : x))
                          )
                        }
                        aria-label={`Select ${item.name}`}
                        className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md border"
                        style={{
                          background: item.selected ? 'var(--herb-solid)' : 'transparent',
                          borderColor: item.selected ? 'var(--herb-solid)' : 'var(--hairline-strong)',
                          color: 'var(--on-herb)',
                        }}
                      >
                        {item.selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </button>

                      {/* Studio Ingredient Image */}
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={{ background: 'color-mix(in srgb, var(--ink) 5%, transparent)' }}
                      >
                        <IngredientStudioIcon ingredient={item.name} size={34} />
                      </div>

                      {/* Editable Name + Spoken Conversion Badge */}
                      <div className="min-w-[120px] flex-1 space-y-1">
                        <input
                          type="text"
                          value={item.name}
                          onChange={e =>
                            setDetected(prev => prev.map(x => (x.id === item.id ? { ...x, name: e.target.value } : x)))
                          }
                          aria-label="Ingredient name"
                          className="w-full rounded-lg border px-2 py-1 text-[13.5px] font-bold outline-none"
                          style={{ background: 'var(--surface)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
                        />
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]" style={{ color: 'var(--ink-3)' }}>
                          <span>{item.aisle}</span>
                          {item.spokenAs && (
                            <span
                              className="rounded-full px-1.5 py-px text-[10px] font-bold"
                              style={{ background: 'var(--herb-soft)', color: 'var(--herb-deep)' }}
                            >
                              “{item.spokenAs}” → {item.name}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Editable Quantity */}
                      <input
                        type="text"
                        value={item.quantity}
                        onChange={e =>
                          setDetected(prev => prev.map(x => (x.id === item.id ? { ...x, quantity: e.target.value } : x)))
                        }
                        placeholder="Qty"
                        aria-label={`Quantity for ${item.name}`}
                        className="w-[78px] shrink-0 rounded-lg border px-2 py-1.5 text-[12.5px] font-semibold outline-none"
                        style={{ background: 'var(--surface)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
                      />

                      {/* Action Selector: Update / Permanent / Out */}
                      <div className="flex w-full items-center justify-between gap-1 pt-0.5">
                        <div className="inline-flex rounded-full border p-0.5" style={{ borderColor: 'var(--hairline)', background: 'var(--surface-muted)' }}>
                          {(
                            [
                              { id: 'update', label: 'Update' },
                              { id: 'add_permanent', label: 'Permanent' },
                              { id: 'remove', label: 'Out' },
                            ] as const
                          ).map(opt => {
                            const active = item.action === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setDetected(prev => prev.map(x => (x.id === item.id ? { ...x, action: opt.id } : x)))
                                }
                                className="cursor-pointer rounded-full border-0 px-2.5 py-0.5 text-[11px] font-bold transition-colors"
                                style={{
                                  background: active
                                    ? opt.id === 'remove'
                                      ? 'var(--accent)'
                                      : opt.id === 'add_permanent'
                                        ? 'var(--ink)'
                                        : 'var(--herb-solid)'
                                    : 'transparent',
                                  color: active ? '#FFFFFF' : 'var(--ink-2)',
                                }}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => setDetected(prev => prev.filter(x => x.id !== item.id))}
                          aria-label={`Remove ${item.name} from list`}
                          className="grid h-7 w-7 cursor-pointer place-items-center rounded-full border-0 bg-transparent"
                          style={{ color: 'var(--ink-3)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Collapsible Manual Add Item Form (auto-normalizes Indian -> Western + quantity + permanent toggle) */}
      {addOpen && (
        <form
          onSubmit={handleManualAdd}
          className="flex flex-wrap items-center gap-2 rounded-2xl border p-3"
          style={{ background: 'var(--surface)', borderColor: 'var(--hairline-strong)' }}
        >
          <input
            type="text"
            autoFocus
            value={addName}
            onChange={e => setAddName(e.target.value)}
            placeholder="Ingredient (e.g. Eggplant, Paneer, Spinach)…"
            aria-label="New ingredient"
            className="min-w-[180px] flex-1 rounded-xl border px-3 py-2 text-[14.5px] outline-none"
            style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
          />
          <input
            type="text"
            value={addQty}
            onChange={e => setAddQty(e.target.value)}
            placeholder="Qty (e.g. 2 lbs)"
            aria-label="Quantity"
            className="w-[120px] rounded-xl border px-3 py-2 text-[14px] outline-none"
            style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
          />
          <SelectPill
            label="Aisle"
            value={addAisle}
            onChange={setAddAisle}
            options={AISLES.map(a => ({ value: a, label: a }))}
          />
          <button
            type="button"
            onClick={() => setAddPermanent(p => !p)}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full border px-3 text-[12.5px] font-bold"
            style={{
              background: addPermanent ? 'var(--accent-soft)' : 'var(--surface-raised)',
              borderColor: addPermanent ? 'var(--accent)' : 'var(--hairline-strong)',
              color: addPermanent ? 'var(--accent)' : 'var(--ink-2)',
            }}
          >
            <Pin className="h-3.5 w-3.5" />
            Permanent
          </button>
          <Button type="submit" variant="primary" disabled={!addName.trim()}>
            <Plus className="h-4 w-4" />
            Save
          </Button>
        </form>
      )}

      {/* Main 4-Tab Pantry Workspace Switcher */}
      <div
        className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl border p-1.5 sm:gap-1.5"
        style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
        role="tablist"
      >
        {(
          [
            { id: 'pantry', label: `On hand (${stockedCount})`, shortLabel: `On hand (${stockedCount})`, icon: <Refrigerator className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> },
            { id: 'update', label: 'Update right now', shortLabel: 'Update', icon: <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> },
            { id: 'cook', label: 'Cook from pantry', shortLabel: 'Cook', icon: <ChefHat className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> },
            { id: 'catalog', label: `All ingredients (${catalog.length})`, shortLabel: `All (${catalog.length})`, icon: <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> },
          ] as const
        ).map(t => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-0 px-2.5 py-2 text-[12.5px] font-bold transition-colors sm:px-3.5 sm:text-[13px]"
              style={{
                background: active ? 'var(--ink)' : 'transparent',
                color: active ? 'var(--bg)' : 'var(--ink-2)',
              }}
            >
              {t.icon}
              <span className="sm:hidden">{t.shortLabel}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 2: UPDATE RIGHT NOW — Fast Fridge & Staple Audit */}
      {tab === 'update' && (
        <div className="space-y-6">
          {/* Quick One-Tap Staple Packs */}
          <div
            className="space-y-3 rounded-2xl border p-4"
            style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="m-0 text-[16px] font-extrabold" style={{ color: 'var(--ink)' }}>
                  1-Tap Staple Packs
                </h2>
                <p className="m-0 text-[12.5px]" style={{ color: 'var(--ink-2)' }}>
                  Toggle full spice &amp; basic sets in one tap, or use Voice Update above for exact fridge counts.
                </p>
              </div>
              <Button variant="primary" onClick={() => setVoiceOpen(true)}>
                <Mic className="h-4 w-4" />
                Speak fridge items
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSetMany(indianKeys, indianStocked < indianKeys.length)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12.5px] font-bold transition-transform active:scale-95"
                style={{
                  background: indianStocked === indianKeys.length ? 'var(--herb-soft)' : 'var(--surface-raised)',
                  borderColor: indianStocked === indianKeys.length ? 'var(--herb-border)' : 'var(--hairline-strong)',
                  color: indianStocked === indianKeys.length ? 'var(--herb-deep)' : 'var(--ink)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Indian Spice Box &amp; Dals ({indianStocked}/{indianKeys.length})
              </button>
              <button
                type="button"
                onClick={() => onSetMany(basicKeys, basicsStocked < basicKeys.length)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12.5px] font-bold transition-transform active:scale-95"
                style={{
                  background: basicsStocked === basicKeys.length ? 'var(--herb-soft)' : 'var(--surface-raised)',
                  borderColor: basicsStocked === basicKeys.length ? 'var(--herb-border)' : 'var(--hairline-strong)',
                  color: basicsStocked === basicKeys.length ? 'var(--herb-deep)' : 'var(--ink)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Everyday Cooking Basics ({basicsStocked}/{basicKeys.length})
              </button>
            </div>
          </div>

          {/* Visual Fridge & Fresh Produce Quick Check-Off */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="m-0 text-[18px] font-extrabold" style={{ color: 'var(--ink)' }}>
                  Fresh Fridge &amp; Produce Check
                </h2>
                <p className="m-0 text-[12.5px]" style={{ color: 'var(--ink-2)' }}>
                  Tap what you have right now, then tap any quick quantity chip.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 text-[11px]" style={{ color: 'var(--ink-3)' }}>
                <span>Quick qty examples:</span>
                {QUICK_QTY_CHIPS.slice(0, 4).map(c => (
                  <span key={c} className="rounded-full border px-2 py-px" style={{ borderColor: 'var(--hairline)' }}>
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {fridgeItems.map(item => renderItemCard(item, true))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: COOK FROM PANTRY — Maximize Pantry Usage + AI Craving Match */}
      {tab === 'cook' && (
        <div className="space-y-6">
          <form
            onSubmit={handleRunPantryAi}
            className="space-y-3 rounded-2xl border p-4"
            style={{ background: 'var(--surface)', borderColor: 'var(--hairline-strong)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="m-0 text-[17px] font-extrabold" style={{ color: 'var(--ink)' }}>
                  AI Pantry Chef
                </h2>
                <p className="m-0 text-[12.5px]" style={{ color: 'var(--ink-2)' }}>
                  Add an optional craving or mood and AI picks the best dishes using your {stockedCount} stocked items.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={pantryCraving}
                onChange={e => setPantryCraving(e.target.value)}
                placeholder="Optional craving (e.g. quick spicy dinner, comforting soup, high protein)…"
                className="min-w-[200px] flex-1 rounded-full border px-4 py-2 text-[14px] outline-none"
                style={{ background: 'var(--surface-raised)', borderColor: 'var(--hairline-strong)', color: 'var(--ink)' }}
              />
              <Button type="submit" variant="primary" disabled={aiPantryLoading}>
                {aiPantryLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Match my pantry
              </Button>
            </div>
            {aiPantryError && (
              <div className="text-[13px] font-medium" style={{ color: 'var(--accent)' }}>
                {aiPantryError}
              </div>
            )}
            {aiPantryRes && (
              <div className="space-y-3 border-t pt-3" style={{ borderColor: 'var(--hairline)' }}>
                <p className="m-0 text-[13.5px] font-semibold" style={{ color: 'var(--ink)' }}>
                  {aiPantryRes.summary}
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {aiPantryRes.picks
                    .map(p => ({ recipe: bySlug[p.slug], why: p.why, badge: p.badge }))
                    .filter((x): x is { recipe: Recipe; why: string; badge: string | undefined } => !!x.recipe)
                    .map(({ recipe, why }) => {
                      const m = pantryMatchForRecipe(recipe, inStock);
                      return (
                        <div key={recipe.slug} className="space-y-1.5">
                          <AirbnbRecipeCard
                            recipe={recipe}
                            onOpen={() => onOpenRecipe(recipe.slug)}
                            inCart={cartSlugs?.has(recipe.slug)}
                            onToggleCart={onToggleCart ? () => onToggleCart(recipe.slug) : undefined}
                          />
                          <div className="space-y-0.5 px-0.5">
                            <div className="font-mono-num text-[11px] font-bold" style={{ color: 'var(--herb-deep)' }}>
                              {m.have}/{m.total} in pantry ({m.pct}%)
                            </div>
                            <p className="m-0 text-[11.5px] leading-snug" style={{ color: 'var(--ink-2)' }}>
                              {why}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </form>

          {/* Deterministic Top Pantry Coverage Recipes */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="m-0 text-[19px] font-extrabold" style={{ color: 'var(--ink)' }}>
                Highest Pantry Match Right Now
              </h2>
              <span className="text-[12px] font-semibold" style={{ color: 'var(--ink-3)' }}>
                Sorted by % of ingredients you already have
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
              {bestPantryRecipes.map(({ recipe, match }) => (
                <div key={recipe.slug} className="space-y-1.5">
                  <AirbnbRecipeCard
                    recipe={recipe}
                    onOpen={() => onOpenRecipe(recipe.slug)}
                    inCart={cartSlugs?.has(recipe.slug)}
                    onToggleCart={onToggleCart ? () => onToggleCart(recipe.slug) : undefined}
                  />
                  <div className="space-y-0.5 px-0.5">
                    <div className="flex items-center justify-between gap-1 text-[11.5px] font-bold">
                      <span style={{ color: match.pct >= 75 ? 'var(--herb-deep)' : 'var(--ink-2)' }}>
                        {match.have}/{match.total} in pantry
                      </span>
                      <span className="font-mono-num" style={{ color: 'var(--ink-3)' }}>
                        {match.pct}%
                      </span>
                    </div>
                    {match.missing.length > 0 ? (
                      <div className="truncate text-[11px]" style={{ color: 'var(--ink-3)' }}>
                        Missing: {match.missing.slice(0, 3).join(', ')}
                        {match.missing.length > 3 ? ` +${match.missing.length - 3}` : ''}
                      </div>
                    ) : (
                      <div className="text-[11px] font-bold" style={{ color: 'var(--herb-deep)' }}>
                        Ready to cook now!
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 1 (MY PANTRY) & TAB 4 (ALL INGREDIENTS) */}
      {(tab === 'pantry' || tab === 'catalog') && (
        <div className="space-y-4">
          {/* Search + Aisle Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="relative flex min-h-[42px] min-w-[220px] flex-1 items-center rounded-full border px-3.5"
              style={{ borderColor: 'var(--hairline-strong)', background: 'var(--surface-raised)' }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--ink-3)' }} />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={tab === 'pantry' ? 'Search what you have on hand…' : 'Search all ingredients…'}
                aria-label="Search pantry ingredients"
                className="w-full border-0 bg-transparent px-2.5 py-1.5 text-[14.5px] outline-none"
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
          </div>

          <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1">
            <button
              type="button"
              onClick={() => setSelectedAisle('All')}
              className="shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold"
              style={{
                background: selectedAisle === 'All' ? 'var(--ink)' : 'var(--surface-raised)',
                borderColor: selectedAisle === 'All' ? 'var(--ink)' : 'var(--hairline-strong)',
                color: selectedAisle === 'All' ? 'var(--bg)' : 'var(--ink-2)',
              }}
            >
              All aisles
            </button>
            {aisleCounts.map(({ aisle: a, count }) => {
              const active = selectedAisle === a;
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => setSelectedAisle(active ? 'All' : a)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold"
                  style={{
                    background: active ? 'var(--ink)' : 'var(--surface-raised)',
                    borderColor: active ? 'var(--ink)' : 'var(--hairline-strong)',
                    color: active ? 'var(--bg)' : 'var(--ink-2)',
                  }}
                >
                  <span>{a}</span>
                  <span className="font-mono-num text-[11px]" style={{ opacity: active ? 0.8 : 0.65 }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {groupedVisible.length === 0 ? (
            <div
              className="flex flex-col items-center gap-3 rounded-2xl border p-10 text-center"
              style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
            >
              <NeonWordplaySign
                size="lg"
                top={{ text: '86’d', style: 'script', color: 'pink', tilt: '-rotate-6' }}
                bottom={{ text: 'OUTTA STOCK', style: 'block', color: 'amber' }}
              />
              <div className="text-[14.5px] font-bold" style={{ color: 'var(--ink)' }}>
                {query ? `No ingredients match “${query}”` : 'No items on hand in this filter yet'}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="primary" onClick={() => setVoiceOpen(true)}>
                  <Mic className="h-4 w-4" />
                  Voice add items
                </Button>
                <Button onClick={() => setTab('update')}>Quick update pantry</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedVisible.map(group => (
                <section key={group.aisle} className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="m-0 text-[16px] font-extrabold tracking-[-0.01em]" style={{ color: 'var(--ink)' }}>
                      {group.aisle}
                    </h2>
                    <span className="font-mono-num text-[12px]" style={{ color: 'var(--ink-3)' }}>
                      {group.items.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {group.items.map(item => renderItemCard(item, true))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}
    </PageFrame>
  );
};
