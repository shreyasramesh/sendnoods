import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { sound } from '../lib/audio';
import { clamp, PageCurl, type Direction } from '../lib/pageCurl';
import type { Recipe } from '../types/recipe';
import { RecipePage } from './RecipePages';

export type { Direction };
export type Page = { recipe: Recipe; number: number; side: 'left' | 'right' };
type Turn = { to: Page; dir: Direction };
type Props = {
  page: Page;
  single: boolean;
  reduced: boolean;
  direction?: Direction;
  adjacent: (dir: Direction) => Page;
  onFlip: (dir: Direction) => void;
};

const keyOf = (p: Page) => p.recipe.slug + ':' + p.side;
type Swipe = {
  id: number; x: number; y: number; width: number; height: number;
  prevX: number; prevTime: number; speed: number; corner: number;
  drag?: Direction; initialTilt?: number; initial: number; progress: number; tilt: number;
};

export function BookLeaves({ page, single, reduced, direction, adjacent, onFlip }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const swipe = useRef<Swipe | null>(null);
  const curl = useRef<PageCurl | null>(null);
  const [shown, setShown] = useState(page);
  const [turn, setTurn] = useState<Turn | null>(null);
  const previous = useRef(page);

  if (!turn && shown !== page) {
    if (reduced || keyOf(shown) === keyOf(page)) setShown(page);
    else setTurn({ to: page, dir: direction ?? (page.number < shown.number ? -1 : 1) });
  }

  useLayoutEffect(() => {
    if (reduced && keyOf(previous.current) !== keyOf(page)) {
      const dir = direction ?? (page.number < previous.current.number ? -1 : 1);
      void sound.pageTurn(dir === 1 ? 'forward' : 'back');
    }
    previous.current = page;
  }, [reduced, page, direction]);

  useLayoutEffect(() => {
    if (!turn) return;
    const sheet = new PageCurl(root.current!, single, turn.dir, completed => {
      if (completed) setShown(turn.to);
      setTurn(null);
    });
    curl.current = sheet;
    const s = swipe.current;
    if (s?.drag) sheet.follow(s.progress, s.tilt);
    return () => {
      if (swipe.current?.drag) sound.stopPageTurn();
      sheet.destroy();
      curl.current = null;
    };
  }, [turn, single]);

  useLayoutEffect(() => {
    if (!turn || swipe.current?.drag) return;
    const reverse = keyOf(page) === keyOf(shown);
    const skipping = !reverse && keyOf(page) !== keyOf(turn.to);
    curl.current?.release(reverse ? 0 : 1, { fast: skipping });
  }, [page, shown, turn]);

  function start(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary) return cancel();
    if (e.button !== 0 || (e.target as Element).closest('button, a, input')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const corner = 2 * (e.clientY - rect.top) / rect.height - 1;
    if (e.pointerType === 'mouse') e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    swipe.current = {
      id: e.pointerId, x: e.clientX, y: e.clientY, width: rect.width, height: rect.height,
      prevX: e.clientX, prevTime: e.timeStamp, speed: 0, corner,
      initial: 0, progress: 0, tilt: 0,
    };
  }

  function move(e: PointerEvent) {
    const s = swipe.current;
    if (!s || e.pointerId !== s.id) return;
    const dx = s.x - e.clientX, dy = s.y - e.clientY;
    const elapsed = Math.max(1, e.timeStamp - s.prevTime);
    const vx = clamp((s.prevX - e.clientX) * 1000 / elapsed / s.width, -6, 6);
    // A short velocity history avoids a jump when the last sample is noisy.
    s.speed += (vx - s.speed) * (1 - Math.exp(-elapsed / 32));
    s.prevX = e.clientX;
    s.prevTime = e.timeStamp;
    if (reduced) return;
    if (!s.drag) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.4) return cancel();
      const dir = dx > 0 ? 1 : -1;
      if (turn && curl.current) {
        // Catch a moving sheet on the return stroke. Consecutive flicks in
        // the same direction advance through the queue instead.
        if (dir === turn.dir && curl.current.target === 1) return;
        s.initial = curl.current.progress;
        s.initialTilt = curl.current.tilt;
        s.drag = turn.dir;
      } else {
        s.drag = dir;
        setTurn({ to: adjacent(dir), dir });
      }
    }
    // A reflected edge moves twice as far as its crease. On the cover
    // screen only half of the sheet's full travel is visible.
    const travel = single ? s.width * 2 : s.width;
    s.progress = clamp(s.initial + s.drag * dx / travel);
    const tilt = clamp(s.corner * .86 + dy / s.height * 1.6, -1, 1);
    s.tilt = s.initialTilt === undefined ? tilt
      : s.initialTilt + (tilt - s.initialTilt) * clamp(Math.abs(dx) / 100);
    curl.current?.follow(s.progress, s.tilt);
    sound.brushPage(s.speed, s.drag === 1 ? s.progress : 1 - s.progress);
  }

  function cancel() {
    const s = swipe.current;
    swipe.current = null;
    if (!s?.drag) return;
    const keep = keyOf(shown) !== keyOf(page);
    if (curl.current) curl.current.release(keep ? 1 : 0, { speed: 0, quiet: true });
    else {
      sound.stopPageTurn();
      setTurn(null);
    }
  }

  function end(e: PointerEvent) {
    const s = swipe.current;
    if (!s || e.pointerId !== s.id) return;
    const dx = s.x - e.clientX, dy = s.y - e.clientY;
    const distance = Math.abs(dx);
    const velocity = s.speed * Math.exp(-Math.max(0, e.timeStamp - s.prevTime - 32) / 48);
    const dir = dx > 0 ? 1 : -1;
    const flick = distance > 26 && dir * velocity > .76;
    const advance = distance >= Math.abs(dy) * 1.4 && (flick || distance >= Math.min(96, s.width * .19));
    if (!s.drag) {
      swipe.current = null;
      if (advance) onFlip(dir);
      return;
    }
    // A deliberate return stroke closes the curl even after a long drag.
    if (!advance || dir * velocity < -.65) return cancel();
    swipe.current = null;
    const target = dir === s.drag ? 1 : 0;
    curl.current?.release(target, { speed: s.drag * velocity * (single ? .5 : 1) });
    const selected = keyOf(shown) === keyOf(page) ? 0 : 1;
    if (target !== selected) onFlip(dir);
  }

  return (
    <div ref={root} className={'leaves' + (turn ? turn.dir === 1 ? ' forward' : ' backward' : '')}
      onPointerDown={start} onPointerMove={move} onPointerUp={end}
      onPointerCancel={cancel} onLostPointerCapture={cancel}>
      {(turn ? [shown, turn.to] : [shown]).map(p => (
        <div className="spread" key={keyOf(p)} inert={!!turn && p !== turn.to} aria-hidden={!!turn && p !== turn.to}>
          {(['left', 'right'] as const).map(side => (!single || p.side === side) && (
            <div className={'leaf leaf-' + side} key={side}>
              <div className="fold-window"><div className="fold-face">
                <RecipePage side={side} recipe={p.recipe} number={p.number} />
              </div></div>
            </div>
          ))}
        </div>
      ))}
      {single && turn && <div className="leaf unprinted" inert aria-hidden="true">
        <div className="fold-window"><div className="fold-face">
          <div className="paper"><span className="page-shade" /></div>
        </div></div>
      </div>}
    </div>
  );
}
