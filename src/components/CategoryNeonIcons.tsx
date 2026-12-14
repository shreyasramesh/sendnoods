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
  halo: string;
}

/**
 * Witty typographic neon wall signs — modeled directly after "Send NOODS" and "yes, chef!"
 * (hand-bent cursive script + condensed uppercase neon block, dual out-of-phase buzzing transformers,
 * zero generic clipart).
 */
const WORDPLAY_SIGNS: Record<Exclude<NeonCategoryKey, 'cocktails' | 'asian'>, WordplaySignSpec> = {
  italian: {
    top: { text: 'PASTA', style: 'block', color: 'amber' },
    bottom: { text: 'la vista', style: 'script', color: 'red', tilt: '-rotate-3' },
    halo: 'radial-gradient(56% 58% at 50% 34%, rgba(255, 184, 0, 0.14) 0%, transparent 74%), radial-gradient(56% 58% at 50% 72%, rgba(255, 36, 56, 0.14) 0%, transparent 74%)',
  },
  'north-indian': {
    top: { text: 'CURRY', style: 'block', color: 'orange' },
    bottom: { text: 'on!', style: 'script', color: 'amber', tilt: '-rotate-6' },
    halo: 'radial-gradient(60% 60% at 50% 40%, rgba(255, 94, 26, 0.15) 0%, transparent 74%), radial-gradient(54% 56% at 52% 72%, rgba(255, 184, 0, 0.14) 0%, transparent 74%)',
  },
  'south-indian': {
    top: { text: 'daily', style: 'script', color: 'green', tilt: '-rotate-6' },
    bottom: { text: 'DOSA', style: 'block', color: 'amber' },
    halo: 'radial-gradient(56% 56% at 44% 34%, rgba(34, 242, 139, 0.14) 0%, transparent 74%), radial-gradient(58% 58% at 54% 72%, rgba(255, 196, 46, 0.15) 0%, transparent 74%)',
  },
  paneer: {
    top: { text: 'PANEER', style: 'block', color: 'amber' },
    bottom: { text: '& dear', style: 'script', color: 'orange', tilt: '-rotate-3' },
    halo: 'radial-gradient(58% 58% at 50% 36%, rgba(255, 196, 46, 0.15) 0%, transparent 74%), radial-gradient(56% 56% at 50% 74%, rgba(255, 94, 26, 0.14) 0%, transparent 74%)',
  },
  breakfast: {
    top: { text: 'chai', style: 'script', color: 'pink', tilt: '-rotate-6' },
    bottom: { text: 'HARD', style: 'block', color: 'amber' },
    halo: 'radial-gradient(54% 56% at 44% 34%, rgba(255, 46, 136, 0.15) 0%, transparent 74%), radial-gradient(58% 58% at 54% 72%, rgba(255, 184, 0, 0.14) 0%, transparent 74%)',
  },
  'breads-rice': {
    top: { text: 'NAAN', style: 'block', color: 'amber' },
    bottom: { text: 'stop', style: 'script', color: 'red', tilt: '-rotate-6' },
    halo: 'radial-gradient(58% 58% at 50% 36%, rgba(255, 196, 46, 0.15) 0%, transparent 74%), radial-gradient(56% 56% at 50% 74%, rgba(255, 36, 56, 0.14) 0%, transparent 74%)',
  },
  chutneys: {
    top: { text: 'get', style: 'script', color: 'green', tilt: '-rotate-6' },
    bottom: { text: 'SAUCY', style: 'block', color: 'pink' },
    halo: 'radial-gradient(54% 56% at 44% 34%, rgba(34, 242, 139, 0.14) 0%, transparent 74%), radial-gradient(58% 58% at 54% 72%, rgba(255, 46, 136, 0.15) 0%, transparent 74%)',
  },
  desserts: {
    top: { text: 'just', style: 'script', color: 'pink', tilt: '-rotate-6' },
    bottom: { text: 'DESSERTS', style: 'block', color: 'amber' },
    halo: 'radial-gradient(54% 56% at 44% 34%, rgba(255, 46, 136, 0.15) 0%, transparent 74%), radial-gradient(58% 58% at 54% 72%, rgba(255, 196, 46, 0.14) 0%, transparent 74%)',
  },
  mexican: {
    top: { text: 'TACO', style: 'block', color: 'amber' },
    bottom: { text: '’bout it', style: 'script', color: 'green', tilt: '-rotate-3' },
    halo: 'radial-gradient(56% 58% at 50% 36%, rgba(255, 196, 46, 0.15) 0%, transparent 74%), radial-gradient(58% 58% at 50% 74%, rgba(34, 242, 139, 0.14) 0%, transparent 74%)',
  },
  brunch: {
    top: { text: 'BRUNCH', style: 'block', color: 'amber' },
    bottom: { text: 'o’clock', style: 'script', color: 'pink', tilt: '-rotate-3' },
    halo: 'radial-gradient(58% 58% at 50% 36%, rgba(255, 196, 46, 0.15) 0%, transparent 74%), radial-gradient(56% 56% at 50% 74%, rgba(255, 46, 136, 0.14) 0%, transparent 74%)',
  },
  'work-meals': {
    top: { text: 'out of', style: 'script', color: 'red', tilt: '-rotate-3' },
    bottom: { text: 'OFFICE', style: 'block', color: 'cyan' },
    halo: 'radial-gradient(54% 56% at 46% 34%, rgba(255, 36, 56, 0.14) 0%, transparent 74%), radial-gradient(58% 58% at 52% 72%, rgba(0, 212, 204, 0.15) 0%, transparent 74%)',
  },
  starters: {
    top: { text: 'just a', style: 'script', color: 'violet', tilt: '-rotate-6' },
    bottom: { text: 'TEASE', style: 'block', color: 'amber' },
    halo: 'radial-gradient(56% 56% at 46% 34%, rgba(217, 70, 239, 0.15) 0%, transparent 74%), radial-gradient(58% 58% at 54% 72%, rgba(255, 196, 46, 0.14) 0%, transparent 74%)',
  },
  salads: {
    top: { text: 'LEAF', style: 'block', color: 'green' },
    bottom: { text: 'me alone', style: 'script', color: 'amber', tilt: '-rotate-3' },
    halo: 'radial-gradient(58% 58% at 50% 36%, rgba(34, 242, 139, 0.15) 0%, transparent 74%), radial-gradient(56% 56% at 50% 74%, rgba(255, 196, 46, 0.14) 0%, transparent 74%)',
  },
  cafe: {
    top: { text: 'espresso', style: 'script', color: 'amber', tilt: '-rotate-6' },
    bottom: { text: 'YOURSELF', style: 'block', color: 'pink' },
    halo: 'radial-gradient(56% 56% at 46% 34%, rgba(255, 184, 0, 0.15) 0%, transparent 74%), radial-gradient(58% 58% at 54% 72%, rgba(255, 46, 136, 0.15) 0%, transparent 74%)',
  },
  'recipes-to-try': {
    top: { text: 'ORDER', style: 'block', color: 'pink' },
    bottom: { text: 'up!', style: 'script', color: 'cyan', tilt: '-rotate-6' },
    halo: 'radial-gradient(58% 58% at 50% 36%, rgba(255, 46, 136, 0.15) 0%, transparent 74%), radial-gradient(56% 56% at 50% 74%, rgba(0, 212, 204, 0.15) 0%, transparent 74%)',
  },
  default: {
    top: { text: 'chef’s', style: 'script', color: 'pink', tilt: '-rotate-6' },
    bottom: { text: 'KISS', style: 'block', color: 'amber' },
    halo: 'radial-gradient(56% 56% at 46% 34%, rgba(255, 46, 136, 0.15) 0%, transparent 74%), radial-gradient(56% 56% at 54% 72%, rgba(255, 196, 46, 0.14) 0%, transparent 74%)',
  },
};

const NeonLine: React.FC<{
  line: LineSpec;
  size: 'compact' | 'md' | 'lg';
  buzz: 'primary' | 'alt';
  delay?: string;
}> = ({ line, size, buzz, delay }) => {
  const colorClass = `neon-${line.color}-text`;
  const isScript = line.style === 'script';
  const sizeClass = isScript
    ? size === 'compact'
      ? 'text-[16px] sm:text-[19px]'
      : size === 'lg'
        ? 'text-[22px] sm:text-[26px]'
        : 'text-[18px] sm:text-[21px]'
    : size === 'compact'
      ? 'text-[17px] sm:text-[20px] tracking-[0.06em]'
      : size === 'lg'
        ? 'text-[23px] sm:text-[28px] tracking-[0.06em]'
        : 'text-[19px] sm:text-[22px] tracking-[0.06em]';

  return (
    <span
      className={`${buzz === 'primary' ? 'neon-buzz' : 'neon-buzz-alt'} inline-block leading-none`}
      style={delay ? { animationDelay: delay } : undefined}
    >
      <span
        className={`inline-block whitespace-nowrap leading-[0.98] ${
          isScript ? `font-neon-script ${line.tilt || '-rotate-3'}` : 'font-neon-block uppercase'
        } ${colorClass} ${sizeClass}`}
      >
        {line.text}
      </span>
    </span>
  );
};

/**
 * Reusable buzzing dark-backed typographic neon plaque (used for categories & cheeky empty states).
 */
export const NeonWordplaySign: React.FC<{
  top: LineSpec;
  bottom: LineSpec;
  halo?: string;
  size?: 'compact' | 'md' | 'lg';
  className?: string;
}> = ({
  top,
  bottom,
  halo = 'radial-gradient(56% 56% at 46% 34%, rgba(255, 46, 136, 0.16) 0%, transparent 74%), radial-gradient(58% 58% at 54% 72%, rgba(0, 212, 204, 0.15) 0%, transparent 74%)',
  size = 'md',
  className = '',
}) => (
  <span
    aria-hidden="true"
    className={`neon-plaque relative inline-flex w-fit shrink-0 items-center justify-center overflow-hidden border align-middle select-none ${
      size === 'compact'
        ? 'rounded-[14px] px-3 py-2 sm:rounded-[16px] sm:px-3.5 sm:py-2'
        : size === 'lg'
          ? 'rounded-[18px] px-6 py-3.5 sm:rounded-[20px] sm:px-7 sm:py-4'
          : 'rounded-[16px] px-3.5 py-2 sm:rounded-[18px] sm:px-4.5 sm:py-2.5'
    } ${className}`}
  >
    <span
      className="neon-wall-halo pointer-events-none absolute inset-0"
      style={{ background: halo }}
    />
    <span className={`relative z-10 inline-flex flex-col items-center justify-center leading-none ${size === 'lg' ? 'gap-1' : 'gap-0.5'}`}>
      <NeonLine line={top} size={size} buzz="primary" />
      <NeonLine line={bottom} size={size} buzz="alt" delay="0ms, -2.1s" />
    </span>
  </span>
);

/**
 * Renders the witty, buzzing neon plaque for any recipe Category.
 * Uses Cocktails (clinking martini glasses) and Asian (Send NOODS) as the flagship references,
 * and cheeky hand-bent typographic neon puns for every other category.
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
      halo={sign.halo}
      size={compact ? 'compact' : 'md'}
      className={className}
    />
  );
};
