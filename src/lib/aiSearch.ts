import { normalizePantryInput, type Aisle } from './ingredients';

export interface ParsedPantryItem {
  id: string;
  key: string;
  name: string;
  spokenAs?: string;
  quantity: string;
  action: 'update' | 'add_permanent' | 'remove';
  aisle: Aisle;
  selected: boolean;
}

/** Parse typed/pasted pantry notes into normalized, deduplicated American/Western pantry items */
export async function parsePantryItems(transcript: string): Promise<ParsedPantryItem[]> {
  const res = await fetch('/api/pantry-parse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Could not parse pantry items (${res.status})`);

  const rawItems: Array<{
    name: string;
    spokenAs?: string | null;
    quantity?: string;
    action?: 'update' | 'add_permanent' | 'remove';
    aisle?: Aisle;
  }> = Array.isArray(data.items) ? data.items : [];

  // Dedupe via canonical Western key so "brinjal" + "eggplant" NEVER repeat
  const byKey = new Map<string, ParsedPantryItem>();
  rawItems.forEach((raw, idx) => {
    const norm = normalizePantryInput(raw.name);
    const spoken =
      raw.spokenAs && raw.spokenAs.toLowerCase() !== norm.name.toLowerCase()
        ? raw.spokenAs
        : norm.normalizedFrom;
    const existing = byKey.get(norm.key);
    if (existing) {
      if (!existing.quantity && raw.quantity) existing.quantity = raw.quantity;
      if (raw.action === 'add_permanent') existing.action = 'add_permanent';
      return;
    }
    byKey.set(norm.key, {
      id: `${norm.key}-${idx}`,
      key: norm.key,
      name: norm.name,
      spokenAs: spoken,
      quantity: (raw.quantity || '').trim(),
      action: raw.action || 'update',
      aisle: raw.aisle || norm.aisle,
      selected: true,
    });
  });

  return [...byKey.values()];
}
