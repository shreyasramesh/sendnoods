import { sound } from './audio';

export type Direction = 1 | -1;
export const clamp = (value: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));

type Face = ReturnType<typeof face>;
function face(leaf: HTMLElement, role: string) {
  leaf.dataset.sheet = role;
  return {
    leaf,
    window: leaf.querySelector<HTMLElement>('.fold-window')!,
    paper: leaf.querySelector<HTMLElement>('.fold-face')!,
    shade: leaf.querySelector<HTMLElement>('.page-shade')!,
  };
}

// A tilted half-plane cuts the paper at the bend. Counter-rotate the printed
// front inside the moving window and reflect the reverse about the same line.
// Only two real pages move, with no canvas snapshots or duplicated recipe text.
export class PageCurl {
  private front: Face;
  private back: Face;
  private below: Face;
  private width: number;
  private height: number;
  private resize: ResizeObserver;
  private frame = 0;
  tilt = .46;
  private velocity = 0;
  private fast = false;
  progress = 0;
  target: 0 | 1 | null = null;

  constructor(
    root: HTMLElement,
    private single: boolean,
    readonly dir: Direction,
    private finish: (completed: boolean) => void,
  ) {
    const [old, next] = root.querySelectorAll<HTMLElement>('.spread');
    const side = dir === 1 ? '.leaf-right' : '.leaf-left';
    const opposite = dir === 1 ? '.leaf-left' : '.leaf-right';
    this.front = face(old.querySelector(single ? '.leaf' : side)!, 'front');
    this.back = face(single ? root.querySelector('.unprinted')! : next.querySelector(opposite)!, 'back');
    this.below = face(next.querySelector(single ? '.leaf' : side)!, 'below');
    const bounds = this.front.leaf.getBoundingClientRect();
    this.width = bounds.width;
    this.height = bounds.height;
    this.draw(0);
    this.resize = new ResizeObserver(([entry]) => {
      this.width = entry.contentRect.width;
      this.height = entry.contentRect.height;
      this.draw(this.progress);
    });
    this.resize.observe(this.front.leaf);
  }

  private draw(p: number) {
    this.progress = p;
    const w = this.width, h = this.height, sign = this.dir;
    const lift = Math.sin(Math.PI * p);
    // Find the perpendicular bisector between the loose edge and the finger.
    // The tilt eases to zero at the spine and is bounded on tall pages.
    const maxSlope = Math.min(.31, .5 * w / h, 18 / Math.max(1, w * p));
    const slope = sign * this.tilt * maxSlope * lift;
    const angle = Math.atan(slope);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const atFinger = w * cos - p * w / cos + sign * this.tilt * h / 2 * sin;
    const d = Math.max(Math.abs(sin) * h / 2, atFinger);
    const spine = sign === 1 ? 0 : w;
    const reverse = w - spine;
    const origin = this.single ? spine : reverse;
    const x = sign * d * cos, y = h / 2 + sign * d * sin;
    const rotate = `rotate(${angle}rad)`;
    this.front.window.style.transform = `translate3d(${spine + x}px,${y}px,0) ${rotate}`;
    this.back.window.style.transform = `translate3d(${origin + x}px,${y}px,0) ${rotate}`;
    this.front.paper.style.transform = `translateX(${-sign*d}px) rotate(${-angle}rad) translate(${-spine}px,${-h/2}px)`;

    // Perspective foreshortens the ink at the roll and lifts the free edge.
    const bend = .062 * lift;
    const k = sign * bend / Math.max(.4 * w, w - d);
    const pivot = -this.tilt * h / 2;
    const arch = `matrix3d(${1-bend},${pivot*k},0,${k}, 0,1,0,0, 0,0,1,0, 0,0,0,1)`;
    this.back.paper.style.transform = `${arch} translateX(${sign*d}px) ${rotate} translate(${-reverse}px,${-h/2}px)`;

    const intensity = Math.min(1, lift * 3.6);
    const radius = .12 + .88 * Math.sqrt(lift);
    this.back.shade.style.transform = `translate(${reverse}px,${h/2}px) rotate(${-angle}rad) translateX(${-sign*d}px) scaleX(${sign*radius})`;
    this.below.shade.style.transform = `translate(${spine}px,${h/2}px) ${rotate} translateX(${sign*d}px) scaleX(${-sign*radius})`;
    this.below.shade.style.opacity = String(intensity);
    this.back.shade.style.opacity = String(intensity);
  }

  follow(p: number, tilt: number) {
    cancelAnimationFrame(this.frame);
    this.target = null;
    this.tilt = tilt;
    this.draw(clamp(p));
  }

  // Solve a damped spring analytically. Stop at first contact with the stack
  // so the sheet cannot bounce through the book. Audio uses that same time.
  release(target: 0 | 1, options: { speed?: number; quiet?: boolean; fast?: boolean } = {}) {
    const { speed = this.velocity, quiet = false, fast = false } = options;
    const accelerating = this.target === target;
    if (accelerating && (this.fast || !fast)) return;
    cancelAnimationFrame(this.frame);
    this.fast = fast;
    this.target = target;
    const from = this.progress;
    const delta = target - from;
    const distance = Math.abs(delta);
    const velocity = clamp(speed * Math.sign(delta), 0, 5);
    const base = fast || quiet ? .24 : this.single ? .38 : .51;
    const duration = base * (.36 + .64 * Math.sqrt(distance)) / (1 + velocity * .08);
    const omega = 4.16 / duration;
    const decay = .8 * omega;
    const freq = .6 * omega;
    const b = (decay - Math.min(velocity / Math.max(.01, distance), decay)) / freq;
    const seconds = (Math.PI / 2 + Math.atan(b)) / freq;
    if (quiet) sound.stopPageTurn();
    else if (!accelerating) {
      const forward = target === 1 ? this.dir === 1 : this.dir === -1;
      void sound.pageTurn(forward ? 'forward' : 'back', seconds, 1 - distance);
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.max(0, now - start) / 1000;
      if (t >= seconds || distance < .0001) {
        this.draw(target);
        this.finish(target === 1);
        return;
      }
      const c = Math.cos(freq * t), s = Math.sin(freq * t);
      const envelope = Math.exp(-decay * t);
      const offset = c + b * s;
      this.velocity = delta * envelope * (decay * offset + freq * (s - b * c));
      this.draw(clamp(target - delta * envelope * offset));
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  destroy() {
    this.resize.disconnect();
    cancelAnimationFrame(this.frame);
    for (const { leaf, window, paper, shade } of [this.front, this.back, this.below]) {
      delete leaf.dataset.sheet;
      window.style.removeProperty('transform');
      paper.style.removeProperty('transform');
      shade.style.removeProperty('transform');
      shade.style.removeProperty('opacity');
    }
  }
}
