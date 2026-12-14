import React from 'react';
import { CocktailsNeonBarBanner, SendNoodsHeroBanner } from './BrandMotifs';

export type NeonCategoryKey =
  | 'cocktails'
  | 'asian'
  | 'italian'
  | 'north-indian'
  | 'south-indian'
  | 'paneer'
  | 'breakfast'
  | 'breads-rice'
  | 'chutneys'
  | 'desserts'
  | 'mexican'
  | 'brunch'
  | 'work-meals'
  | 'starters'
  | 'salads'
  | 'cafe'
  | 'recipes-to-try'
  | 'default';

export function categoryToNeonKey(name?: string): NeonCategoryKey {
  const s = (name || '').toLowerCase().trim();
  if (s.includes('cocktail') || s.includes('drink') || s.includes('bar')) return 'cocktails';
  if (s.includes('caf') || s.includes('coffee') || s.includes('latte')) return 'cafe';
  if (s.includes('asian') || s.includes('noodle') || s.includes('ramen')) return 'asian';
  if (s.includes('italian') || s.includes('mediterranean') || s.includes('pasta')) return 'italian';
  if (s.includes('paneer')) return 'paneer';
  if (s.includes('south indian') || s.includes('dosa') || s.includes('idli')) return 'south-indian';
  if (s.includes('north indian')) return 'north-indian';
  if (s.includes('breakfast') || s.includes('snack')) return 'breakfast';
  if (s.includes('bread') || s.includes('rice')) return 'breads-rice';
  if (s.includes('chutney') || s.includes('raita')) return 'chutneys';
  if (s.includes('dessert') || s.includes('sweet')) return 'desserts';
  if (s.includes('mexican') || s.includes('taco')) return 'mexican';
  if (s.includes('brunch')) return 'brunch';
  if (s.includes('work')) return 'work-meals';
  if (s.includes('starter') || s.includes('appetizer')) return 'starters';
  if (s.includes('salad') || s.includes('side')) return 'salads';
  if (s.includes('try') || s.includes('bell')) return 'recipes-to-try';
  return 'default';
}

type NeonColor = 'pink' | 'cyan' | 'red' | 'amber' | 'orange' | 'green' | 'violet';

interface LineSpec {
  text: string;
  style: 'script' | 'block';
  color: NeonColor;
  tilt?: string;
}

interface WordplaySignSpec {
  top: LineSpec;
  bottom: LineSpec;
  sketch: string;
}

/**
 * Editorial hand-drawn ink illustration plaques — each category pairs a bespoke monoline
 * black-ink drawing with witty serif/sans wordplay (no glowing neon boxes).
 */
const WORDPLAY_SIGNS: Record<Exclude<NeonCategoryKey, 'cocktails' | 'asian'>, WordplaySignSpec> = {
  italian: {
    top: { text: 'PASTA', style: 'block', color: 'amber' },
    bottom: { text: 'la vista', style: 'script', color: 'red' },
    sketch: '/assets/sketches/italian.jpg',
  },
  'north-indian': {
    top: { text: 'CURRY', style: 'block', color: 'orange' },
    bottom: { text: 'on!', style: 'script', color: 'amber' },
    sketch: '/assets/sketches/north-indian.jpg',
  },
  'south-indian': {
    top: { text: 'daily', style: 'script', color: 'green' },
    bottom: { text: 'DOSA', style: 'block', color: 'amber' },
    sketch: '/assets/sketches/south-indian.jpg',
  },
  paneer: {
    top: { text: 'PANEER', style: 'block', color: 'amber' },
    bottom: { text: '& dear', style: 'script', color: 'orange' },
    sketch: '/assets/sketches/paneer.jpg',
  },
  breakfast: {
    top: { text: 'chai', style: 'script', color: 'pink' },
    bottom: { text: 'HARD', style: 'block', color: 'amber' },
    sketch: '/assets/sketches/breakfast.jpg',
  },
  'breads-rice': {
    top: { text: 'NAAN', style: 'block', color: 'amber' },
    bottom: { text: 'stop', style: 'script', color: 'red' },
    sketch: '/assets/sketches/breads-rice.jpg',
  },
  chutneys: {
    top: { text: 'get', style: 'script', color: 'green' },
    bottom: { text: 'SAUCY', style: 'block', color: 'pink' },
    sketch: '/assets/sketches/chutneys.jpg',
  },
  desserts: {
    top: { text: 'just', style: 'script', color: 'pink' },
    bottom: { text: 'DESSERTS', style: 'block', color: 'amber' },
    sketch: '/assets/sketches/desserts.jpg',
  },
  mexican: {
    top: { text: 'TACO', style: 'block', color: 'amber' },
    bottom: { text: '’bout it', style: 'script', color: 'green' },
    sketch: '/assets/sketches/mexican.jpg',
  },
  brunch: {
    top: { text: 'BRUNCH', style: 'block', color: 'amber' },
    bottom: { text: 'o’clock', style: 'script', color: 'pink' },
    sketch: '/assets/sketches/brunch.jpg',
  },
  'work-meals': {
    top: { text: 'out of', style: 'script', color: 'red' },
    bottom: { text: 'OFFICE', style: 'block', color: 'cyan' },
    sketch: '/assets/sketches/work-meals.jpg',
  },
  starters: {
    top: { text: 'just a', style: 'script', color: 'violet' },
    bottom: { text: 'TEASE', style: 'block', color: 'amber' },
    sketch: '/assets/sketches/starters.jpg',
  },
  salads: {
    top: { text: 'LEAF', style: 'block', color: 'green' },
    bottom: { text: 'me alone', style: 'script', color: 'amber' },
    sketch: '/assets/sketches/salads.jpg',
  },
  cafe: {
    top: { text: 'espresso', style: 'script', color: 'amber' },
    bottom: { text: 'YOURSELF', style: 'block', color: 'pink' },
    sketch: '/assets/sketches/cafe.jpg',
  },
  'recipes-to-try': {
    top: { text: 'ORDER', style: 'block', color: 'pink' },
    bottom: { text: 'up!', style: 'script', color: 'cyan' },
    sketch: '/assets/sketches/recipes-to-try.jpg',
  },
  default: {
    top: { text: 'chef’s', style: 'script', color: 'pink' },
    bottom: { text: 'KISS', style: 'block', color: 'amber' },
    sketch: '/assets/sketches/yes-chef.jpg',
  },
};

const InkLine: React.FC<{
  line: LineSpec;
  size: 'compact' | 'md' | 'lg';
}> = ({ line, size }) => {
  const isScript = line.style === 'script';
  const sizeClass = isScript
    ? size === 'compact'
      ? 'text-[15px] sm:text-[17px]'
      : size === 'lg'
        ? 'text-[20px] sm:text-[23px]'
        : 'text-[16px] sm:text-[18px]'
    : size === 'compact'
      ? 'text-[14px] sm:text-[16px] tracking-[0.06em]'
      : size === 'lg'
        ? 'text-[19px] sm:text-[22px] tracking-[0.06em]'
        : 'text-[15px] sm:text-[18px] tracking-[0.06em]';

  return (
    <span
      className={`inline-block whitespace-nowrap leading-[1.05] ${
        isScript ? 'font-neon-script' : 'font-neon-block uppercase'
      } ${sizeClass}`}
      style={{ color: isScript ? 'var(--ink-2)' : 'var(--ink)' }}
    >
      {line.text}
    </span>
  );
};

function inferSketchForWordplay(topText: string, bottomText: string): string {
  const combined = `${topText} ${bottomText}`.toLowerCase();
  if (combined.includes('swipe') || combined.includes('deck') || combined.includes('match')) {
    return '/assets/sketches/couple-swipe.jpg';
  }
  if (combined.includes('nood')) return '/assets/sketches/asian.jpg';
  if (combined.includes('stock') || combined.includes('86')) return '/assets/sketches/recipes-to-try.jpg';
  return '/assets/sketches/yes-chef.jpg';
}

/**
 * Reusable editorial hand-drawn ink plaque (used for categories, Couple Swipe & cheeky empty states).
 */
export const NeonWordplaySign: React.FC<{
  top: LineSpec;
  bottom: LineSpec;
  halo?: string;
  sketchSrc?: string;
  size?: 'compact' | 'md' | 'lg';
  className?: string;
}> = ({
  top,
  bottom,
  sketchSrc,
  size = 'md',
  className = '',
}) => {
  const src = sketchSrc || inferSketchForWordplay(top.text, bottom.text);
  const imgSize =
    size === 'compact'
      ? 'h-[38px] w-[38px] sm:h-[44px] sm:w-[44px]'
      : size === 'lg'
        ? 'h-[62px] w-[62px] sm:h-[72px] sm:w-[72px]'
        : 'h-[44px] w-[44px] sm:h-[52px] sm:w-[52px]';

  return (
    <span
      aria-hidden="true"
      className={`sketch-plaque relative inline-flex w-fit shrink-0 items-center justify-center gap-2.5 overflow-hidden border align-middle select-none ${
        size === 'compact'
          ? 'rounded-[14px] px-2.5 py-1.5 sm:rounded-[16px] sm:px-3 sm:py-1.5'
          : size === 'lg'
            ? 'rounded-[18px] px-4 py-2.5 sm:rounded-[20px] sm:px-5 sm:py-3'
            : 'rounded-[16px] px-3 py-1.5 sm:rounded-[18px] sm:px-3.5 sm:py-2'
      } ${className}`}
    >
      <img src={src} alt="" className={`ink-sketch shrink-0 ${imgSize}`} />
      <span className={`inline-flex flex-col items-start justify-center leading-none ${size === 'lg' ? 'gap-1' : 'gap-0.5'}`}>
        <InkLine line={top} size={size} />
        <InkLine line={bottom} size={size} />
      </span>
    </span>
  );
};

/**
 * Renders the editorial hand-drawn ink plaque for any recipe Category.
 */
export const CategoryNeonSign: React.FC<{
  category?: string;
  compact?: boolean;
  className?: string;
}> = ({ category, compact = false, className = '' }) => {
  const key = categoryToNeonKey(category);

  if (key === 'cocktails') {
    return <CocktailsNeonBarBanner compact={compact} />;
  }
  if (key === 'asian') {
    return <SendNoodsHeroBanner compact={compact} />;
  }

  const sign = WORDPLAY_SIGNS[key];
  return (
    <NeonWordplaySign
      top={sign.top}
      bottom={sign.bottom}
      sketchSrc={sign.sketch}
      size={compact ? 'compact' : 'md'}
      className={className}
    />
  );
};
