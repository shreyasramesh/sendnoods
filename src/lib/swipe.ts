import type { DayKey } from './planner';

export type SwipeVote = 'yes' | 'no' | 'super';
export type PartnerKey = 'a' | 'b';

export interface CoupleSwipeSession {
  id: string;
  weekOffset: number;
  weekLabel: string;
  createdAt: string;
  updatedAt: string;
  committedAt?: string;
  partners: {
    a: { name: string };
    b: { name: string };
  };
  officeDays: DayKey[];
  cookingDays: DayKey[];
  deck: string[];
  votes: {
    a: Record<string, SwipeVote>;
    b: Record<string, SwipeVote>;
  };
}

const LOCAL_PREFIX = 'sendnoods-swipe-session:';
const NAMES_KEY = 'sendnoods-couple-names';
const LAST_SESSION_KEY = 'sendnoods-last-swipe-session';

export function loadSavedPartnerNames(): { a: string; b: string } {
  try {
    const raw = localStorage.getItem(NAMES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.a === 'string' && typeof parsed.b === 'string') {
        const a = parsed.a.trim() && parsed.a.trim() !== 'Partner A' ? parsed.a.trim() : 'Shrey';
        const b = parsed.b.trim() && parsed.b.trim() !== 'Partner' && parsed.b.trim() !== 'Partner B' ? parsed.b.trim() : 'Lava';
        return { a, b };
      }
    }
  } catch {
    // ignore
  }
  return { a: 'Shrey', b: 'Lava' };
}

export function savePartnerNames(a: string, b: string) {
  try {
    localStorage.setItem(NAMES_KEY, JSON.stringify({ a: a.trim() || 'Shrey', b: b.trim() || 'Lava' }));
  } catch {
    // ignore
  }
}

export function saveLastSwipeSessionRef(id: string, partner: PartnerKey) {
  try {
    localStorage.setItem(LAST_SESSION_KEY, JSON.stringify({ id, partner, savedAt: Date.now() }));
  } catch {
    // ignore
  }
}

export function loadLastSwipeSessionRef(): { id: string; partner: PartnerKey } | null {
  try {
    const raw = localStorage.getItem(LAST_SESSION_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    // Keep active for 8 days
    if (p?.id && (p.partner === 'a' || p.partner === 'b') && Date.now() - (p.savedAt || 0) < 8 * 86400_000) {
      return { id: p.id, partner: p.partner };
    }
  } catch {
    // ignore
  }
  return null;
}

function readLocalSession(id: string): CoupleSwipeSession | null {
  try {
    const raw = localStorage.getItem(`${LOCAL_PREFIX}${id}`);
    return raw ? (JSON.parse(raw) as CoupleSwipeSession) : null;
  } catch {
    return null;
  }
}

function writeLocalSession(session: CoupleSwipeSession) {
  try {
    localStorage.setItem(`${LOCAL_PREFIX}${session.id}`, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export function getMutualMatches(session: CoupleSwipeSession): {
  matches: string[];
  superCraves: Set<string>;
  oneSided: string[];
} {
  const matches: string[] = [];
  const superCraves = new Set<string>();
  const oneSided: string[] = [];
  const aVotes = session.votes.a || {};
  const bVotes = session.votes.b || {};

  for (const slug of session.deck) {
    const va = aVotes[slug];
    const vb = bVotes[slug];
    const aPos = va === 'yes' || va === 'super';
    const bPos = vb === 'yes' || vb === 'super';
    if (aPos && bPos) {
      matches.push(slug);
      if (va === 'super' || vb === 'super') superCraves.add(slug);
    } else if ((aPos && vb !== 'no') || (bPos && va !== 'no')) {
      // One partner liked it and the other hasn't vetoed (or super-craved it)
      if (va === 'super' || vb === 'super') oneSided.unshift(slug);
      else oneSided.push(slug);
    }
  }
  return { matches, superCraves, oneSided };
}

export async function createSwipeSession(params: {
  weekOffset: number;
  weekLabel: string;
  weekPrefix: string;
  partnerAName: string;
  partnerBName: string;
  officeDays: DayKey[];
  cookingDays: DayKey[];
  deck: string[];
}): Promise<{ session: CoupleSwipeSession; localOnly: boolean }> {
  try {
    const res = await fetch('/api/swipe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'create', ...params }),
    });
    if (res.ok) {
      const data = (await res.json()) as { session: CoupleSwipeSession };
      writeLocalSession(data.session);
      return { session: data.session, localOnly: false };
    }
  } catch {
    // fallback to localStorage for local dev / offline
  }

  const now = new Date().toISOString();
  const rand = Math.random().toString(36).slice(2, 8);
  const session: CoupleSwipeSession = {
    id: `${params.weekPrefix}-${rand}`,
    weekOffset: params.weekOffset,
    weekLabel: params.weekLabel,
    createdAt: now,
    updatedAt: now,
    partners: {
      a: { name: params.partnerAName || 'Shrey' },
      b: { name: params.partnerBName || 'Lava' },
    },
    officeDays: params.officeDays,
    cookingDays: params.cookingDays,
    deck: params.deck,
    votes: { a: {}, b: {} },
  };
  writeLocalSession(session);
  return { session, localOnly: true };
}

export async function fetchSwipeSession(id: string): Promise<CoupleSwipeSession | null> {
  try {
    const res = await fetch(`/api/swipe?id=${encodeURIComponent(id)}`, { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { session: CoupleSwipeSession };
      writeLocalSession(data.session);
      return data.session;
    }
  } catch {
    // fallback below
  }
  return readLocalSession(id);
}

export async function recordSwipeVote(
  id: string,
  partner: PartnerKey,
  slug: string,
  vote: SwipeVote | null
): Promise<{ session: CoupleSwipeSession | null; isNewMatch: boolean }> {
  try {
    const res = await fetch('/api/swipe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'vote', id, partner, slug, vote }),
    });
    if (res.ok) {
      const data = (await res.json()) as { session: CoupleSwipeSession; isNewMatch: boolean };
      writeLocalSession(data.session);
      return data;
    }
  } catch {
    // fallback below
  }
  const local = readLocalSession(id);
  if (!local) return { session: null, isNewMatch: false };
  const other: PartnerKey = partner === 'a' ? 'b' : 'a';
  const prev = local.votes[partner][slug];
  if (vote === null) delete local.votes[partner][slug];
  else local.votes[partner][slug] = vote;
  local.updatedAt = new Date().toISOString();
  writeLocalSession(local);
  const nowPos = vote === 'yes' || vote === 'super';
  const wasPos = prev === 'yes' || prev === 'super';
  const otherPos = local.votes[other][slug] === 'yes' || local.votes[other][slug] === 'super';
  return { session: local, isNewMatch: nowPos && !wasPos && otherPos };
}

export async function dealMoreSwipeCards(id: string, extraDeck: string[]): Promise<CoupleSwipeSession | null> {
  try {
    const res = await fetch('/api/swipe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'deal', id, extraDeck }),
    });
    if (res.ok) {
      const data = (await res.json()) as { session: CoupleSwipeSession };
      writeLocalSession(data.session);
      return data.session;
    }
  } catch {
    // fallback below
  }
  const local = readLocalSession(id);
  if (!local) return null;
  const set = new Set(local.deck);
  for (const s of extraDeck) {
    if (!set.has(s)) {
      local.deck.push(s);
      set.add(s);
    }
  }
  local.updatedAt = new Date().toISOString();
  writeLocalSession(local);
  return local;
}

export async function markSwipeCommitted(id: string): Promise<void> {
  try {
    await fetch('/api/swipe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'commit', id }),
    });
  } catch {
    // ignore
  }
  const local = readLocalSession(id);
  if (local) {
    local.committedAt = new Date().toISOString();
    writeLocalSession(local);
  }
}

export function buildPartnerLink(sessionId: string, partner: PartnerKey): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://send-noods.vercel.app';
  return `${origin}/swipe/${encodeURIComponent(sessionId)}?p=${partner}`;
}
