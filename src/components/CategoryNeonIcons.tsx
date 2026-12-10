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
  | 'recipes-to-try'
  | 'default';

export function categoryToNeonKey(name?: string): NeonCategoryKey {
  const s = (name || '').toLowerCase().trim();
  if (s.includes('cocktail') || s.includes('drink') || s.includes('bar')) return 'cocktails';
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

type NeonGas = 'red' | 'pink' | 'amber' | 'orange' | 'green' | 'cyan' | 'violet';

interface TubeSpec {
  gas: NeonGas;
  outerWidth?: number;
  coreWidth?: number;
  buzz: 'primary' | 'alt';
  delay?: string;
  paths: React.ReactNode;
}

interface PlaqueTheme {
  halo: string;
  viewBox: string;
  tubes: TubeSpec[];
}

const DualNeonGroup: React.FC<{ tube: TubeSpec }> = ({ tube }) => (
  <g
    className={`neon-${tube.gas}-svg ${tube.buzz === 'primary' ? 'neon-buzz' : 'neon-buzz-alt'}`}
    style={tube.delay ? { animationDelay: tube.delay } : undefined}
  >
    <g
      stroke={`var(--nt-${tube.gas})`}
      strokeWidth={tube.outerWidth ?? 4.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tube.paths}
    </g>
    <g
      stroke={`var(--nt-${tube.gas}-core)`}
      strokeWidth={tube.coreWidth ?? 1.45}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tube.paths}
    </g>
  </g>
);

const PLAQUES: Record<Exclude<NeonCategoryKey, 'cocktails' | 'asian'>, PlaqueTheme> = {
  /** Italian & Mediterranean — Twirling fork lifting spaghetti over pasta bowl + basil leaf */
  italian: {
    halo: 'radial-gradient(56% 64% at 46% 52%, rgba(255, 168, 36, 0.16) 0%, transparent 74%), radial-gradient(48% 58% at 74% 34%, rgba(34, 229, 132, 0.12) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'red',
        buzz: 'primary',
        paths: (
          <>
            {/* Classic trattoria pasta bowl */}
            <path d="M24 58 H118 C114 76 96 86 71 86 C46 86 28 76 24 58 Z" />
            <path d="M52 86 H90" />
          </>
        ),
      },
      {
        gas: 'amber',
        buzz: 'alt',
        paths: (
          <>
            {/* Twirled pasta mound + lifted noodle strands */}
            <path d="M36 56 C44 43, 62 42, 71 48 C80 42, 98 43, 106 56" />
            <path d="M62 46 C59 35, 65 28, 72 26 C79 28, 83 36, 80 46" />
            {/* Fork handle + tines angled in */}
            <path d="M138 14 L92 32 M92 32 L78 26 M92 32 L80 34 M92 32 L83 41" />
          </>
        ),
      },
      {
        gas: 'green',
        outerWidth: 4.0,
        coreWidth: 1.3,
        buzz: 'primary',
        delay: '0ms, -1.7s',
        paths: (
          <>
            {/* Fresh basil leaf accent */}
            <path d="M32 38 C32 24, 46 20, 52 28 C48 39, 39 42, 32 38 Z" />
          </>
        ),
      },
    ],
  },

  /** North Indian — Steaming copper handi / kadhai pot with rising spice aroma swirls */
  'north-indian': {
    halo: 'radial-gradient(64% 68% at 50% 58%, rgba(255, 104, 24, 0.16) 0%, transparent 74%), radial-gradient(48% 48% at 50% 24%, rgba(255, 209, 102, 0.12) 0%, transparent 72%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'orange',
        buzz: 'primary',
        paths: (
          <>
            {/* Rounded copper kadhai / handi pot + side loop handles */}
            <path d="M36 46 H124 C122 72 104 85 80 85 C56 85 38 72 36 46 Z" />
            <path d="M36 52 C22 50, 20 66, 35 67" />
            <path d="M124 52 C138 50, 140 66, 125 67" />
            <path d="M56 85 H104" />
          </>
        ),
      },
      {
        gas: 'amber',
        outerWidth: 4.2,
        coreWidth: 1.35,
        buzz: 'alt',
        paths: (
          <>
            {/* Three curling aromatic masala steam wisps */}
            <path d="M58 38 C53 29, 63 23, 58 14" />
            <path d="M80 35 C75 25, 86 19, 80 9" />
            <path d="M102 38 C97 29, 107 23, 102 14" />
          </>
        ),
      },
    ],
  },

  /** South Indian — Crispy golden masala dosa cone on banana leaf + chutney katori */
  'south-indian': {
    halo: 'radial-gradient(58% 64% at 48% 58%, rgba(44, 229, 116, 0.14) 0%, transparent 74%), radial-gradient(50% 52% at 56% 42%, rgba(255, 196, 46, 0.14) 0%, transparent 72%)',
    viewBox: '0 0 164 96',
    tubes: [
      {
        gas: 'green',
        buzz: 'alt',
        paths: (
          <>
            {/* Banana leaf platter silhouette */}
            <path d="M16 74 C44 86, 118 86, 148 70" />
            <path d="M22 72 C34 62, 50 58, 66 58" />
          </>
        ),
      },
      {
        gas: 'amber',
        buzz: 'primary',
        paths: (
          <>
            {/* Iconic crisp rolled Masala Dosa cone */}
            <path d="M24 64 L118 22 C126 30, 128 45, 118 54 L24 64 Z" />
            <ellipse cx="118" cy="38" rx="9" ry="16" transform="rotate(-14 118 38)" />
          </>
        ),
      },
      {
        gas: 'pink',
        outerWidth: 4.0,
        coreWidth: 1.3,
        buzz: 'alt',
        delay: '0ms, -2.1s',
        paths: (
          <>
            {/* Small chutney / sambar katori bowl */}
            <path d="M114 64 H144 C142 74, 136 78, 129 78 C122 78, 116 74, 114 64 Z" />
          </>
        ),
      },
    ],
  },

  /** Paneer — Diagonal sizzling Paneer Tikka skewer with glowing cubes & tandoor flames */
  paneer: {
    halo: 'radial-gradient(64% 68% at 50% 48%, rgba(255, 96, 36, 0.16) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'amber',
        buzz: 'primary',
        paths: (
          <>
            {/* Diagonal skewer rod + 3 plump paneer tikka cubes */}
            <path d="M18 78 L34 66 M124 22 L144 12" />
            <rect x="34" y="48" width="24" height="22" rx="4" transform="rotate(-28 46 59)" />
            <rect x="66" y="34" width="24" height="22" rx="4" transform="rotate(-28 78 45)" />
            <rect x="98" y="20" width="24" height="22" rx="4" transform="rotate(-28 110 31)" />
          </>
        ),
      },
      {
        gas: 'red',
        outerWidth: 4.2,
        coreWidth: 1.35,
        buzz: 'alt',
        paths: (
          <>
            {/* Tandoor ember flames licking up below the skewer */}
            <path d="M58 84 C54 74, 62 70, 64 62 C69 69, 73 75, 67 84" />
            <path d="M90 82 C87 72, 95 66, 97 58 C102 66, 106 72, 100 82" />
            <path d="M120 80 C118 73, 124 68, 126 62 C130 68, 132 74, 127 80" />
          </>
        ),
      },
    ],
  },

  /** Indian Breakfast & Snacks — Crisp golden Samosa + steaming cutting Chai glass */
  breakfast: {
    halo: 'radial-gradient(54% 64% at 36% 58%, rgba(255, 176, 30, 0.16) 0%, transparent 74%), radial-gradient(48% 58% at 72% 48%, rgba(255, 77, 130, 0.14) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'amber',
        buzz: 'primary',
        paths: (
          <>
            {/* Iconic folded crispy samosa */}
            <path d="M22 76 L54 24 L86 76 C68 82, 40 82, 22 76 Z" />
            <path d="M54 24 C56 44, 52 58, 38 74" />
          </>
        ),
      },
      {
        gas: 'pink',
        buzz: 'alt',
        paths: (
          <>
            {/* Cutting chai glass + rising chai steam */}
            <path d="M100 38 H136 L130 78 H106 L100 38 Z" />
            <path d="M104 54 H132" />
            <path d="M111 29 C108 22, 115 17, 112 10" />
            <path d="M125 29 C122 22, 129 17, 126 10" />
          </>
        ),
      },
    ],
  },

  /** Breads & Rice — Teardrop blistered garlic naan + steaming rice bowl */
  'breads-rice': {
    halo: 'radial-gradient(56% 64% at 44% 52%, rgba(255, 198, 64, 0.16) 0%, transparent 74%), radial-gradient(48% 58% at 72% 54%, rgba(255, 94, 87, 0.13) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'amber',
        buzz: 'primary',
        paths: (
          <>
            {/* Teardrop garlic naan with char bubbles */}
            <path d="M46 14 C64 26, 74 44, 72 64 C70 78, 58 84, 46 84 C34 84, 22 78, 20 64 C18 44, 28 26, 46 14 Z" />
            <path d="M38 46 C40 43, 44 43, 45 46" />
            <path d="M52 60 C54 57, 58 57, 59 60" />
            <path d="M35 66 C37 63, 41 63, 42 66" />
          </>
        ),
      },
      {
        gas: 'red',
        buzz: 'alt',
        paths: (
          <>
            {/* Rounded bowl with fluffy basmati dome + steam */}
            <path d="M84 54 H142 C140 72, 128 82, 113 82 C98 82, 86 72, 84 54 Z" />
            <path d="M88 52 C94 37, 132 37, 138 52" />
            <path d="M106 28 C103 21, 109 16, 107 10" />
            <path d="M121 28 C118 21, 124 16, 122 10" />
          </>
        ),
      },
    ],
  },

  /** Chutneys, Raitas & Sides — Trio of glowing condiment katori bowls + spoon */
  chutneys: {
    halo: 'radial-gradient(40% 62% at 24% 58%, rgba(29, 242, 155, 0.15) 0%, transparent 74%), radial-gradient(40% 62% at 52% 58%, rgba(255, 59, 92, 0.13) 0%, transparent 74%), radial-gradient(40% 62% at 78% 58%, rgba(0, 212, 204, 0.14) 0%, transparent 74%)',
    viewBox: '0 0 166 96',
    tubes: [
      {
        gas: 'green',
        buzz: 'primary',
        paths: (
          <>
            {/* Mint chutney katori */}
            <path d="M14 52 H54 C52 70, 44 78, 34 78 C24 78, 16 70, 14 52 Z" />
            <path d="M22 44 C26 35, 34 34, 38 42" />
          </>
        ),
      },
      {
        gas: 'pink',
        buzz: 'alt',
        paths: (
          <>
            {/* Tamarind chutney katori */}
            <path d="M63 52 H103 C101 70, 93 78, 83 78 C73 78, 65 70, 63 52 Z" />
            <path d="M74 44 C78 36, 88 36, 92 44" />
          </>
        ),
      },
      {
        gas: 'cyan',
        buzz: 'primary',
        delay: '0ms, -2.5s',
        paths: (
          <>
            {/* Cooling raita katori + tasting spoon */}
            <path d="M112 52 H152 C150 70, 142 78, 132 78 C122 78, 114 70, 112 52 Z" />
            <path d="M134 46 L148 20" />
          </>
        ),
      },
    ],
  },

  /** Desserts — Neon diner cherry-topped sundae glass + sparkling stars */
  desserts: {
    halo: 'radial-gradient(56% 64% at 50% 44%, rgba(255, 68, 159, 0.16) 0%, transparent 74%), radial-gradient(48% 48% at 50% 74%, rgba(255, 198, 70, 0.12) 0%, transparent 72%)',
    viewBox: '0 0 150 96',
    tubes: [
      {
        gas: 'pink',
        buzz: 'primary',
        paths: (
          <>
            {/* Swirled ice cream scoops + glowing cherry on top */}
            <path d="M46 46 C44 33, 57 26, 66 30 C71 22, 85 22, 89 31 C99 29, 107 37, 104 46" />
            <circle cx="75" cy="18" r="6" />
            <path d="M77 12 C80 7, 86 6, 90 9" />
          </>
        ),
      },
      {
        gas: 'amber',
        buzz: 'alt',
        paths: (
          <>
            {/* Classic fluted parlor sundae glass + sparkles */}
            <path d="M42 48 H108 L94 70 H56 L42 48 Z" />
            <path d="M75 70 V84 M56 84 H94" />
            <path d="M26 30 V38 M22 34 H30" />
            <path d="M124 24 V32 M120 28 H128" />
          </>
        ),
      },
    ],
  },

  /** Mexican — Street taco + fiery neon chili pepper + fiesta spark */
  mexican: {
    halo: 'radial-gradient(50% 64% at 42% 58%, rgba(255, 196, 46, 0.14) 0%, transparent 74%), radial-gradient(48% 58% at 72% 42%, rgba(255, 46, 77, 0.15) 0%, transparent 74%)',
    viewBox: '0 0 162 96',
    tubes: [
      {
        gas: 'amber',
        buzz: 'primary',
        paths: (
          <>
            {/* Folded crispy taco shell */}
            <path d="M18 74 C22 36, 94 36, 98 74 Z" />
          </>
        ),
      },
      {
        gas: 'green',
        outerWidth: 4.2,
        coreWidth: 1.35,
        buzz: 'alt',
        paths: (
          <>
            {/* Wavy cilantro/guac filling + chili stem */}
            <path d="M28 50 C36 42, 46 48, 56 42 C66 48, 76 42, 86 50" />
            <path d="M126 26 C129 18, 136 14, 142 15" />
          </>
        ),
      },
      {
        gas: 'red',
        buzz: 'primary',
        delay: '0ms, -1.9s',
        paths: (
          <>
            {/* Curved fiery jalapeño / chili pepper */}
            <path d="M126 28 C116 32, 112 48, 118 64 C122 74, 132 82, 144 82 C136 70, 138 56, 136 42 C135 33, 131 28, 126 28 Z" />
          </>
        ),
      },
    ],
  },

  /** Brunch — Sizzling sunny-side-up egg + tall bubbly mimosa flute */
  brunch: {
    halo: 'radial-gradient(54% 64% at 38% 54%, rgba(255, 199, 44, 0.15) 0%, transparent 74%), radial-gradient(48% 62% at 74% 48%, rgba(255, 93, 115, 0.14) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'pink',
        buzz: 'alt',
        paths: (
          <>
            {/* Organic fried egg white cloud */}
            <path d="M24 56 C18 42, 30 28, 46 30 C56 20, 78 24, 80 40 C92 46, 90 66, 76 72 C64 80, 42 78, 34 70 C26 68, 22 62, 24 56 Z" />
          </>
        ),
      },
      {
        gas: 'amber',
        buzz: 'primary',
        paths: (
          <>
            {/* Bright golden egg yolk + tall mimosa flute + bubbles */}
            <circle cx="56" cy="50" r="13" />
            <path d="M114 20 H136 L132 54 C131 60, 128 63, 125 63 C122 63, 119 60, 118 54 L114 20 Z" />
            <path d="M125 63 V82 M113 82 H137" />
            <circle cx="122" cy="11" r="2" />
            <circle cx="131" cy="14" r="1.5" />
          </>
        ),
      },
    ],
  },

  /** Work Meals — Stacked 3-tier tiffin / bento box + quick-prep lightning bolt */
  'work-meals': {
    halo: 'radial-gradient(56% 66% at 44% 52%, rgba(0, 212, 232, 0.15) 0%, transparent 74%), radial-gradient(46% 56% at 76% 48%, rgba(255, 90, 95, 0.14) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'cyan',
        buzz: 'primary',
        paths: (
          <>
            {/* 3-tier Indian tiffin carrier with handle */}
            <path d="M44 26 V18 C44 13, 86 13, 86 18 V26" />
            <rect x="38" y="26" width="54" height="17" rx="4" />
            <rect x="38" y="45" width="54" height="17" rx="4" />
            <rect x="38" y="64" width="54" height="18" rx="4" />
          </>
        ),
      },
      {
        gas: 'red',
        buzz: 'alt',
        paths: (
          <>
            {/* Quick-prep neon lightning bolt */}
            <path d="M126 16 L108 48 H124 L112 80 L140 42 H123 L126 16 Z" />
          </>
        ),
      },
    ],
  },

  /** Starters — Tapas / small-plate skewer & olive pick with cocktail lounge sparkles */
  starters: {
    halo: 'radial-gradient(60% 66% at 50% 50%, rgba(217, 70, 239, 0.16) 0%, transparent 74%), radial-gradient(44% 48% at 74% 28%, rgba(255, 209, 102, 0.14) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'violet',
        buzz: 'primary',
        paths: (
          <>
            {/* Small-plate dome + crispy bite / crostini */}
            <path d="M22 72 H138 C132 82, 114 86, 80 86 C46 86, 28 82, 22 72 Z" />
            <path d="M40 70 C42 46, 118 46, 120 70" />
          </>
        ),
      },
      {
        gas: 'amber',
        buzz: 'alt',
        paths: (
          <>
            {/* Skewered olive + garnish pick + lounge stars */}
            <circle cx="80" cy="36" r="9" />
            <path d="M80 14 V27 M80 45 V52" />
            <path d="M36 26 V36 M31 31 H41" />
            <path d="M124 22 V32 M119 27 H129" />
          </>
        ),
      },
    ],
  },

  /** Salads & Sides — Fresh tossed salad bowl with leafy greens & crossed wooden servers */
  salads: {
    halo: 'radial-gradient(60% 66% at 50% 52%, rgba(34, 242, 139, 0.15) 0%, transparent 74%), radial-gradient(46% 48% at 58% 30%, rgba(255, 198, 56, 0.12) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'green',
        buzz: 'primary',
        paths: (
          <>
            {/* Crisp salad bowl + leafy greens rising over rim */}
            <path d="M26 52 H134 C130 74, 110 85, 80 85 C50 85, 30 74, 26 52 Z" />
            <path d="M38 50 C34 32, 52 24, 64 36 C72 22, 92 22, 98 36 C110 24, 126 32, 122 50" />
          </>
        ),
      },
      {
        gas: 'amber',
        outerWidth: 4.2,
        coreWidth: 1.35,
        buzz: 'alt',
        paths: (
          <>
            {/* Crossed salad servers + cherry tomato dot */}
            <path d="M114 34 L136 12 M44 34 L24 14" />
            <circle cx="80" cy="40" r="5" />
          </>
        ),
      },
    ],
  },

  /** Recipes to Try — Classic glowing chef's service bell with neon ring waves */
  'recipes-to-try': {
    halo: 'radial-gradient(58% 64% at 50% 58%, rgba(255, 46, 136, 0.15) 0%, transparent 74%), radial-gradient(48% 48% at 50% 24%, rgba(46, 232, 255, 0.14) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        gas: 'pink',
        buzz: 'primary',
        paths: (
          <>
            {/* Classic kitchen pass service bell */}
            <path d="M24 78 H136" />
            <path d="M36 74 C38 40, 122 40, 124 74 Z" />
            <path d="M80 40 V30 M68 30 H92" />
          </>
        ),
      },
      {
        gas: 'cyan',
        outerWidth: 4.0,
        coreWidth: 1.3,
        buzz: 'alt',
        paths: (
          <>
            {/* Ringing electric sound waves */}
            <path d="M32 36 C24 28, 24 20, 32 14" />
            <path d="M128 36 C136 28, 136 20, 128 14" />
            <path d="M44 28 C39 23, 39 18, 44 13" />
            <path d="M116 28 C121 23, 121 18, 116 13" />
          </>
        ),
      },
    ],
  },

  /** Default / Future Dynamic Category — Glowing Chef's Toque + Kitchen sparks */
  default: {
    halo: 'radial-gradient(60% 66% at 50% 50%, rgba(255, 46, 99, 0.15) 0%, transparent 74%)',
    viewBox: '0 0 156 96',
    tubes: [
      {
        gas: 'pink',
        buzz: 'primary',
        paths: (
          <>
            {/* Classic glowing chef's toque hat */}
            <path d="M44 62 C32 58, 30 40, 44 34 C46 20, 68 14, 78 22 C88 14, 110 20, 112 34 C126 40, 124 58, 112 62 V80 H44 V62 Z" />
            <path d="M44 70 H112" />
          </>
        ),
      },
      {
        gas: 'amber',
        outerWidth: 3.8,
        coreWidth: 1.3,
        buzz: 'alt',
        paths: (
          <>
            {/* Kitchen sparks */}
            <path d="M22 24 V32 M18 28 H26" />
            <path d="M134 22 V30 M130 26 H138" />
          </>
        ),
      },
    ],
  },
};

/**
 * Renders the bespoke buzzing neon plaque for any recipe Category.
 * Automatically adapts to Light theme (crisp white backdrop + vivid neon glass tubes)
 * and Dark theme (obsidian black backdrop + white-hot glowing neon tubes).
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

  const theme = PLAQUES[key];
  return (
    <span
      className={`neon-plaque relative inline-flex w-fit shrink-0 items-center justify-center overflow-hidden border align-middle ${
        compact
          ? 'rounded-[14px] px-2.5 py-1.5 sm:rounded-[16px] sm:px-3.5 sm:py-2'
          : 'rounded-[16px] px-3 py-2 sm:rounded-[18px] sm:px-4 sm:py-2.5'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="neon-wall-halo pointer-events-none absolute inset-0"
        style={{ background: theme.halo }}
      />
      <svg
        viewBox={theme.viewBox}
        className={`relative z-10 block overflow-visible ${
          compact ? 'h-[38px] w-auto sm:h-[46px]' : 'h-[44px] w-auto sm:h-[52px]'
        }`}
        fill="none"
        aria-hidden="true"
      >
        {theme.tubes.map((tube, idx) => (
          <DualNeonGroup key={idx} tube={tube} />
        ))}
      </svg>
    </span>
  );
};
