/**
 * Couple Swipe weekly session API backed by Vercel Blob (state/swipe-<id>).
 *
 *   GET  /api/swipe?id=<sessionId>   — fetch latest session state (swipes & matches)
 *   POST /api/swipe                  — create session, record/undo a swipe, deal more cards, or mark committed
 */
import { handle, HttpError } from './_lib/server.js';
import { readDoc, writeDoc } from './_lib/store.js';

export type SwipeVote = 'yes' | 'no' | 'super';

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
  officeDays: string[];
  cookingDays: string[];
  /** Shared ordered list of Lunch & Dinner recipe slugs */
  deck: string[];
  votes: {
    a: Record<string, SwipeVote>;
    b: Record<string, SwipeVote>;
  };
}

function sanitizeId(raw: string): string {
  const clean = raw.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
  if (!clean || clean.length < 4) throw new HttpError(400, 'Invalid swipe session ID.');
  return clean;
}

function randomToken(len = 6): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export const GET = handle(async request => {
  const url = new URL(request.url);
  const rawId = url.searchParams.get('id') || '';
  const id = sanitizeId(rawId);
  const session = await readDoc<CoupleSwipeSession>(`swipe-${id}`);
  if (!session) throw new HttpError(404, 'Swipe session not found.');
  return { session };
});

export const POST = handle(async request => {
  const body = (await request.json().catch(() => ({}))) as Record<string, any>;
  const action = String(body.action || '');

  if (action === 'create') {
    const deck = Array.isArray(body.deck)
      ? body.deck.filter((s: unknown): s is string => typeof s === 'string' && s.length > 0).slice(0, 120)
      : [];
    if (deck.length < 4) throw new HttpError(400, 'Deck needs at least 4 recipes.');

    const weekOffset = Number.isFinite(Number(body.weekOffset)) ? Number(body.weekOffset) : 1;
    const weekLabel = String(body.weekLabel || 'Next week').slice(0, 60);
    const nameA = String(body.partnerAName || 'Partner A').trim().slice(0, 24) || 'Partner A';
    const nameB = String(body.partnerBName || 'Partner B').trim().slice(0, 24) || 'Partner B';
    const officeDays = Array.isArray(body.officeDays)
      ? body.officeDays.filter((d: unknown): d is string => typeof d === 'string').slice(0, 7)
      : [];
    const cookingDays = Array.isArray(body.cookingDays)
      ? body.cookingDays.filter((d: unknown): d is string => typeof d === 'string').slice(0, 7)
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

    const prefix = String(body.weekPrefix || 'wk').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8) || 'wk';
    const id = `${prefix}-${randomToken(6)}`;
    const now = new Date().toISOString();

    const session: CoupleSwipeSession = {
      id,
      weekOffset,
      weekLabel,
      createdAt: now,
      updatedAt: now,
      partners: {
        a: { name: nameA },
        b: { name: nameB },
      },
      officeDays,
      cookingDays,
      deck,
      votes: { a: {}, b: {} },
    };

    await writeDoc(`swipe-${id}`, session);
    return { session };
  }

  if (action === 'vote') {
    const id = sanitizeId(String(body.id || ''));
    const partner: 'a' | 'b' | null = body.partner === 'a' ? 'a' : body.partner === 'b' ? 'b' : null;
    if (!partner) throw new HttpError(400, 'Partner must be "a" or "b".');
    const slug = String(body.slug || '').trim();
    if (!slug) throw new HttpError(400, 'Missing recipe slug.');

    const session = await readDoc<CoupleSwipeSession>(`swipe-${id}`);
    if (!session) throw new HttpError(404, 'Swipe session not found.');

    const other = partner === 'a' ? 'b' : 'a';
    const otherVote = session.votes[other]?.[slug];
    const prevMyVote = session.votes[partner]?.[slug];

    if (body.vote === null || body.vote === undefined) {
      delete session.votes[partner][slug];
    } else if (body.vote === 'yes' || body.vote === 'no' || body.vote === 'super') {
      session.votes[partner][slug] = body.vote;
    } else {
      throw new HttpError(400, 'Invalid vote.');
    }

    const nowPositive = body.vote === 'yes' || body.vote === 'super';
    const wasPositive = prevMyVote === 'yes' || prevMyVote === 'super';
    const otherPositive = otherVote === 'yes' || otherVote === 'super';
    const isNewMatch = nowPositive && !wasPositive && otherPositive;

    session.updatedAt = new Date().toISOString();
    await writeDoc(`swipe-${id}`, session);
    return { session, isNewMatch };
  }

  if (action === 'deal') {
    const id = sanitizeId(String(body.id || ''));
    const extraDeck = Array.isArray(body.extraDeck)
      ? body.extraDeck.filter((s: unknown): s is string => typeof s === 'string' && s.length > 0).slice(0, 40)
      : [];
    const session = await readDoc<CoupleSwipeSession>(`swipe-${id}`);
    if (!session) throw new HttpError(404, 'Swipe session not found.');

    const existing = new Set(session.deck);
    for (const s of extraDeck) {
      if (!existing.has(s)) {
        session.deck.push(s);
        existing.add(s);
      }
    }
    session.updatedAt = new Date().toISOString();
    await writeDoc(`swipe-${id}`, session);
    return { session };
  }

  if (action === 'commit') {
    const id = sanitizeId(String(body.id || ''));
    const session = await readDoc<CoupleSwipeSession>(`swipe-${id}`);
    if (!session) throw new HttpError(404, 'Swipe session not found.');
    const now = new Date().toISOString();
    session.committedAt = now;
    session.updatedAt = now;
    await writeDoc(`swipe-${id}`, session);
    return { session };
  }

  throw new HttpError(400, 'Unknown swipe action.');
});
