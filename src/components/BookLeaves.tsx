import { useLayoutEffect, useRef, useState, type TouchEvent } from 'react';
import { cubicBezier } from 'motion';
import { sound } from '../lib/audio';
import type { Recipe } from '../types/recipe';
import { RecipePage } from './RecipePages';

export type Direction = 1 | -1;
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
function motion(duration: number, x1: number, y1: number, x2: number, y2: number) {
  // Invert the easing when seeking. A held page tracks the finger and
  // continues on the exact same timeline when the finger lifts.
  const timeAt = cubicBezier(y1, x1, y2, x2);
  return {
    duration, easing: `cubic-bezier(${x1},${y1},${x2},${y2})`,
    seek: (progress: number) => timeAt(progress) * duration,
  };
}
const slide = motion(350, .24, .12, .25, 1);
const fold = motion(490, .29, .14, .45, 1);

// Both faces share a single easing curve all the way through the spine.
// Only transforms and opacity change after the browser lays out the paper.
function animateTurn(root: HTMLDivElement, single: boolean, dir: Direction) {
  const [leaving, entering] = root.querySelectorAll<HTMLElement>('.spread');
  const [front, back] = dir === 1 ? [leaving, entering] : [entering, leaving];
  const { duration, easing } = single ? slide : fold;
  const transform = (target: Element, from: string, to: string) =>
    target.animate({ transform: dir === 1 ? [from, to] : [to, from] }, { duration, easing, fill: 'both' });
  const shade = (target: Element, ...opacity: number[]) =>
    target.querySelector('.page-shade')!.animate({ opacity: dir === 1 ? opacity : opacity.reverse() },
      { duration, easing, fill: 'both' });

  if (single) {
    return [
      transform(front, 'translateX(0)', 'translateX(-101%)'),
      transform(back, 'translateX(20%)', 'translateX(0)'),
      shade(back, .42, 0),
    ];
  }
  const right = front.querySelector('.leaf-right')!;
  const left = back.querySelector('.leaf-left')!;
  const flat = 'perspective(3800px) rotateY(0deg)';
  return [
    transform(right, flat, 'perspective(3800px) rotateY(-180deg)'),
    transform(left, 'perspective(3800px) rotateY(180deg)', flat),
    shade(right, 0, .45, 0),
    shade(left, 0, .45, 0),
    shade(front.querySelector('.leaf-left')!, 0, .08, .55),
    shade(back.querySelector('.leaf-right')!, .55, .08, 0),
  ];
}

type Swipe = {
  x: number; y: number; width: number; started: number;
  drag?: Direction; time: number;
};

function scrub(animations: Animation[], time: number) {
  for (const a of animations) {
    if (a.playState !== 'paused') a.pause();
    a.currentTime = time;
  }
}

export function BookLeaves({ page, single, reduced, direction, adjacent, onFlip }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const swipe = useRef<Swipe | null>(null);
  const animations = useRef<Animation[]>([]);
  const [shown, setShown] = useState(page);
  const [turn, setTurn] = useState<Turn | null>(null);
  const lastAudiblePage = useRef(page);

  // Keep each spread mounted under its original key, including its scroll
  // position. During rapid navigation the latest requested page wins.
  if (!turn && shown !== page) {
    if (reduced || keyOf(shown) === keyOf(page)) setShown(page);
    else setTurn({ to: page, dir: direction ?? (page.number < shown.number ? -1 : 1) });
  }

  // The preview under a finger is silent until release. Follow the visible
  // sheet during queued turns, and the selection when motion is reduced.
  useLayoutEffect(() => {
    if (swipe.current?.drag) return;
    const reversing = keyOf(page) === keyOf(shown);
    const target = turn && !reversing ? turn.to : page;
    const previous = lastAudiblePage.current;
    if (keyOf(previous) === keyOf(target)) return;
    lastAudiblePage.current = target;
    const dir = turn
      ? (reversing ? -turn.dir : turn.dir)
      : direction ?? (target.number < previous.number ? -1 : 1);
    void sound.pageTurn(dir === 1 ? 'forward' : 'back');
  }, [page, shown, turn, direction]);

  useLayoutEffect(() => {
    if (!turn) return;
    const group = animateTurn(root.current!, single, turn.dir);
    animations.current = group;
    if (swipe.current?.drag) scrub(group, swipe.current.time);
    group[0].onfinish = () => {
      if (Number(group[0].currentTime) > 0) setShown(turn.to);
      setTurn(null);
    };
    return () => {
      animations.current = [];
      group[0].onfinish = null;
      group.forEach(a => a.cancel());
    };
  }, [turn, single]);

  useLayoutEffect(() => {
    if (!turn || swipe.current?.drag) return;
    const reversing = keyOf(page) === keyOf(shown);
    const skipping = keyOf(page) !== keyOf(turn.to);
    const rate = reversing ? -1.35 : skipping ? 1.85 : 1;
    for (const a of animations.current) {
      if (a.playbackRate !== rate) a.updatePlaybackRate(rate);
      if (a.playState === 'paused') a.play();
    }
  }, [page, shown, turn]);

  function start(e: TouchEvent<HTMLDivElement>) {
    if (e.touches.length !== 1) return cancel();
    const { clientX: x, clientY: y } = e.touches[0];
    swipe.current = { x, y, width: e.currentTarget.clientWidth, started: e.timeStamp, time: 0 };
  }

  function move(e: TouchEvent) {
    const s = swipe.current;
    if (!s || reduced || e.touches.length !== 1) return;
    const dx = s.x - e.touches[0].clientX;
    const dy = s.y - e.touches[0].clientY;
    if (!s.drag) {
      if (turn || Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.5) return cancel();
      s.drag = dx > 0 ? 1 : -1;
      setTurn({ to: adjacent(s.drag), dir: s.drag });
    }
    const distance = Math.max(0, Math.min(.99, s.drag * dx / s.width));
    // Project the horizontal travel of the outer edge onto the page's arc.
    s.time = single ? slide.seek(distance) : fold.seek(Math.acos(1 - 2 * distance) / Math.PI);
    scrub(animations.current, s.time);
  }

  function cancel() {
    if (swipe.current?.drag) {
      if (swipe.current.time === 0 || !animations.current.length) setTurn(null);
      else animations.current.forEach(a => a.reverse());
    }
    swipe.current = null;
  }

  function end(e: TouchEvent) {
    const s = swipe.current;
    if (!s || e.changedTouches.length !== 1 || e.touches.length) return cancel();
    const dx = s.x - e.changedTouches[0].clientX;
    const dy = s.y - e.changedTouches[0].clientY;
    const dir = dx > 0 ? 1 : -1;
    const distance = Math.abs(dx);
    const flick = distance > 26 && distance / Math.max(1, e.timeStamp - s.started) > .5;
    if ((s.drag && s.drag !== dir) || distance < Math.abs(dy) * 1.5 || (!flick && distance < Math.min(88, s.width * .15))) {
      return cancel();
    }
    swipe.current = null;
    onFlip(dir);
  }

  return (
    <div ref={root} className={'leaves' + (turn ? turn.dir === 1 ? ' forward' : ' backward' : '')}
      onTouchStart={start} onTouchMove={move} onTouchEnd={end} onTouchCancel={cancel}>
      {(turn ? [shown, turn.to] : [shown]).map(p => (
        <div className="spread" key={keyOf(p)} inert={!!turn && p !== turn.to} aria-hidden={!!turn && p !== turn.to}>
          {(['left', 'right'] as const).map(side => (!single || p.side === side) && (
            <div className={'leaf leaf-' + side} key={side}>
              <RecipePage side={side} recipe={p.recipe} number={p.number} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
