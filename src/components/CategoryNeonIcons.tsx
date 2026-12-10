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

interface TubeSpec {
  outer: string;
  core: string;
  outerWidth?: number;
  coreWidth?: number;
  glowClass: string;
  buzz: 'primary' | 'alt';
  delay?: string;
  paths: React.ReactNode;
}

interface PlaqueTheme {
  bg: string;
  radial: string;
  border: string;
  shadow: string;
  halo: string;
  viewBox: string;
  tubes: TubeSpec[];
}

const DualNeonGroup: React.FC<{ tube: TubeSpec }> = ({ tube }) => (
  <g
    className={`${tube.glowClass} ${tube.buzz === 'primary' ? 'neon-buzz' : 'neon-buzz-alt'}`}
    style={tube.delay ? { animationDelay: tube.delay } : undefined}
  >
    <g
      stroke={tube.outer}
      strokeWidth={tube.outerWidth ?? 4.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tube.paths}
    </g>
    <g
      stroke={tube.core}
      strokeWidth={tube.coreWidth ?? 1.65}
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
    bg: '#0E0908',
    radial: 'radial-gradient(78% 82% at 50% 50%, #2C120B 0%, #150A08 64%, #0B0706 100%)',
    border: 'rgba(255, 168, 42, 0.42)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(255, 138, 30, 0.34)',
    halo: 'radial-gradient(56% 64% at 46% 52%, rgba(255, 168, 36, 0.25) 0%, transparent 74%), radial-gradient(48% 58% at 74% 34%, rgba(34, 229, 132, 0.16) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#FF3B30',
        core: '#FFE0DD',
        glowClass: 'neon-red-svg',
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
        outer: '#FFB800',
        core: '#FFF6D1',
        glowClass: 'neon-amber-svg',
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
        outer: '#22E584',
        core: '#DCFFED',
        outerWidth: 3.8,
        coreWidth: 1.4,
        glowClass: 'neon-green-svg',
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
    bg: '#100906',
    radial: 'radial-gradient(78% 82% at 50% 50%, #2F1509 0%, #160B07 64%, #0C0705 100%)',
    border: 'rgba(255, 112, 32, 0.44)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(255, 102, 24, 0.36)',
    halo: 'radial-gradient(64% 68% at 50% 58%, rgba(255, 104, 24, 0.26) 0%, transparent 74%), radial-gradient(48% 48% at 50% 24%, rgba(255, 209, 102, 0.18) 0%, transparent 72%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#FF5E1A',
        core: '#FFE2D1',
        glowClass: 'neon-orange-svg',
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
        outer: '#FFD166',
        core: '#FFF9E0',
        outerWidth: 4.0,
        coreWidth: 1.45,
        glowClass: 'neon-amber-svg',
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

  /** South Indian — Crispy golden masala dosa cone on banana leaf + chutney katoris */
  'south-indian': {
    bg: '#080F0A',
    radial: 'radial-gradient(78% 82% at 50% 50%, #0E2918 0%, #09160E 64%, #060C08 100%)',
    border: 'rgba(44, 229, 116, 0.42)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(36, 224, 112, 0.34)',
    halo: 'radial-gradient(58% 64% at 48% 58%, rgba(44, 229, 116, 0.22) 0%, transparent 74%), radial-gradient(50% 52% at 56% 42%, rgba(255, 196, 46, 0.2) 0%, transparent 72%)',
    viewBox: '0 0 164 96',
    tubes: [
      {
        outer: '#24E576',
        core: '#D9FFEA',
        glowClass: 'neon-green-svg',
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
        outer: '#FFBE2E',
        core: '#FFF5D1',
        glowClass: 'neon-amber-svg',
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
        outer: '#FF4D6D',
        core: '#FFE0E6',
        outerWidth: 3.8,
        coreWidth: 1.4,
        glowClass: 'neon-pink-svg',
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
    bg: '#110806',
    radial: 'radial-gradient(78% 82% at 50% 50%, #33130A 0%, #180A07 64%, #0C0605 100%)',
    border: 'rgba(255, 94, 42, 0.45)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(255, 84, 34, 0.36)',
    halo: 'radial-gradient(64% 68% at 50% 48%, rgba(255, 96, 36, 0.28) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#FFD046',
        core: '#FFF8DA',
        glowClass: 'neon-amber-svg',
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
        outer: '#FF3B2F',
        core: '#FFDAD6',
        outerWidth: 4.0,
        coreWidth: 1.45,
        glowClass: 'neon-red-svg',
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
    bg: '#100A06',
    radial: 'radial-gradient(78% 82% at 50% 50%, #2E1B0A 0%, #160E07 64%, #0B0805 100%)',
    border: 'rgba(255, 174, 25, 0.44)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(255, 168, 20, 0.34)',
    halo: 'radial-gradient(54% 64% at 36% 58%, rgba(255, 176, 30, 0.25) 0%, transparent 74%), radial-gradient(48% 58% at 72% 48%, rgba(255, 77, 130, 0.2) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#FFAE19',
        core: '#FFF4D1',
        glowClass: 'neon-amber-svg',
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
        outer: '#FF4D82',
        core: '#FFE0EB',
        glowClass: 'neon-pink-svg',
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
    bg: '#100B06',
    radial: 'radial-gradient(78% 82% at 50% 50%, #2D1F0B 0%, #150F08 64%, #0B0805 100%)',
    border: 'rgba(255, 200, 69, 0.42)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(255, 192, 54, 0.34)',
    halo: 'radial-gradient(56% 64% at 44% 52%, rgba(255, 198, 64, 0.24) 0%, transparent 74%), radial-gradient(48% 58% at 72% 54%, rgba(255, 94, 87, 0.18) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#FFC845',
        core: '#FFF8DB',
        glowClass: 'neon-amber-svg',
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
        outer: '#FF5E57',
        core: '#FFE0DE',
        glowClass: 'neon-red-svg',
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
    bg: '#070E0C',
    radial: 'radial-gradient(78% 82% at 50% 50%, #0D2920 0%, #081512 64%, #060B09 100%)',
    border: 'rgba(29, 242, 155, 0.42)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(29, 242, 155, 0.32)',
    halo: 'radial-gradient(40% 62% at 24% 58%, rgba(29, 242, 155, 0.24) 0%, transparent 74%), radial-gradient(40% 62% at 52% 58%, rgba(255, 59, 92, 0.2) 0%, transparent 74%), radial-gradient(40% 62% at 78% 58%, rgba(0, 229, 212, 0.22) 0%, transparent 74%)',
    viewBox: '0 0 166 96',
    tubes: [
      {
        outer: '#1DF29B',
        core: '#DBFFF0',
        glowClass: 'neon-green-svg',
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
        outer: '#FF3B5C',
        core: '#FFDCE3',
        glowClass: 'neon-pink-svg',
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
        outer: '#00E5D4',
        core: '#DEFFFC',
        glowClass: 'neon-cyan-svg',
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
    bg: '#10080D',
    radial: 'radial-gradient(78% 82% at 50% 50%, #2E0E24 0%, #160912 64%, #0B060A 100%)',
    border: 'rgba(255, 68, 159, 0.44)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(255, 68, 159, 0.36)',
    halo: 'radial-gradient(56% 64% at 50% 44%, rgba(255, 68, 159, 0.28) 0%, transparent 74%), radial-gradient(48% 48% at 50% 74%, rgba(255, 224, 130, 0.16) 0%, transparent 72%)',
    viewBox: '0 0 150 96',
    tubes: [
      {
        outer: '#FF449F',
        core: '#FFE0F0',
        glowClass: 'neon-pink-svg',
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
        outer: '#FFD86B',
        core: '#FFF9E3',
        glowClass: 'neon-amber-svg',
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
    bg: '#0A0F08',
    radial: 'radial-gradient(78% 82% at 50% 50%, #152B11 0%, #0D160B 64%, #070B06 100%)',
    border: 'rgba(52, 245, 124, 0.42)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(52, 245, 124, 0.34)',
    halo: 'radial-gradient(50% 64% at 42% 58%, rgba(255, 196, 46, 0.22) 0%, transparent 74%), radial-gradient(48% 58% at 72% 42%, rgba(255, 46, 77, 0.24) 0%, transparent 74%)',
    viewBox: '0 0 162 96',
    tubes: [
      {
        outer: '#FFC42E',
        core: '#FFF6D4',
        glowClass: 'neon-amber-svg',
        buzz: 'primary',
        paths: (
          <>
            {/* Folded crispy taco shell */}
            <path d="M18 74 C22 36, 94 36, 98 74 Z" />
          </>
        ),
      },
      {
        outer: '#34F57C',
        core: '#DBFFE7',
        outerWidth: 4.0,
        coreWidth: 1.45,
        glowClass: 'neon-green-svg',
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
        outer: '#FF2E4D',
        core: '#FFDAE0',
        glowClass: 'neon-red-svg',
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
    bg: '#100C07',
    radial: 'radial-gradient(78% 82% at 50% 50%, #2F200B 0%, #161008 64%, #0C0906 100%)',
    border: 'rgba(255, 199, 44, 0.44)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(255, 199, 44, 0.34)',
    halo: 'radial-gradient(54% 64% at 38% 54%, rgba(255, 199, 44, 0.25) 0%, transparent 74%), radial-gradient(48% 62% at 74% 48%, rgba(255, 93, 115, 0.22) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#FF5D73',
        core: '#FFE2E6',
        glowClass: 'neon-pink-svg',
        buzz: 'alt',
        paths: (
          <>
            {/* Organic fried egg white cloud */}
            <path d="M24 56 C18 42, 30 28, 46 30 C56 20, 78 24, 80 40 C92 46, 90 66, 76 72 C64 80, 42 78, 34 70 C26 68, 22 62, 24 56 Z" />
          </>
        ),
      },
      {
        outer: '#FFC72C',
        core: '#FFF8D6',
        glowClass: 'neon-amber-svg',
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
    bg: '#070D10',
    radial: 'radial-gradient(78% 82% at 50% 50%, #0D2530 0%, #081318 64%, #050A0D 100%)',
    border: 'rgba(36, 229, 255, 0.42)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(36, 229, 255, 0.34)',
    halo: 'radial-gradient(56% 66% at 44% 52%, rgba(36, 229, 255, 0.24) 0%, transparent 74%), radial-gradient(46% 56% at 76% 48%, rgba(255, 90, 95, 0.22) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#24E5FF',
        core: '#E0FCFF',
        glowClass: 'neon-cyan-svg',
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
        outer: '#FF5A5F',
        core: '#FFE0E2',
        glowClass: 'neon-red-svg',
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
    bg: '#100812',
    radial: 'radial-gradient(78% 82% at 50% 50%, #2C0E34 0%, #150819 64%, #0B050D 100%)',
    border: 'rgba(217, 70, 239, 0.44)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(217, 70, 239, 0.36)',
    halo: 'radial-gradient(60% 66% at 50% 50%, rgba(217, 70, 239, 0.28) 0%, transparent 74%), radial-gradient(44% 48% at 74% 28%, rgba(255, 209, 102, 0.2) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#D946EF',
        core: '#FCE3FF',
        glowClass: 'neon-violet-svg',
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
        outer: '#FFD166',
        core: '#FFF9DF',
        glowClass: 'neon-amber-svg',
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
    bg: '#07100B',
    radial: 'radial-gradient(78% 82% at 50% 50%, #0E2E1D 0%, #081710 64%, #050C08 100%)',
    border: 'rgba(34, 242, 139, 0.44)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(34, 242, 139, 0.34)',
    halo: 'radial-gradient(60% 66% at 50% 52%, rgba(34, 242, 139, 0.26) 0%, transparent 74%), radial-gradient(46% 48% at 58% 30%, rgba(217, 255, 61, 0.16) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#22F28B',
        core: '#DCFFF0',
        glowClass: 'neon-green-svg',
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
        outer: '#FFC93C',
        core: '#FFF9DE',
        outerWidth: 4.0,
        coreWidth: 1.45,
        glowClass: 'neon-amber-svg',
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
    bg: '#10080E',
    radial: 'radial-gradient(78% 82% at 50% 50%, #2E0D22 0%, #150811 64%, #0B0509 100%)',
    border: 'rgba(255, 46, 136, 0.44)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(255, 46, 136, 0.36)',
    halo: 'radial-gradient(58% 64% at 50% 58%, rgba(255, 46, 136, 0.26) 0%, transparent 74%), radial-gradient(48% 48% at 50% 24%, rgba(46, 232, 255, 0.2) 0%, transparent 74%)',
    viewBox: '0 0 160 96',
    tubes: [
      {
        outer: '#FF2E88',
        core: '#FFE0EF',
        glowClass: 'neon-pink-svg',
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
        outer: '#2EE8FF',
        core: '#E0FDFF',
        outerWidth: 3.8,
        coreWidth: 1.4,
        glowClass: 'neon-cyan-svg',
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

  /** Default / Future Dynamic Category — Glowing Chef's Toque + Crossed Knives spark */
  default: {
    bg: '#0E090C',
    radial: 'radial-gradient(78% 82% at 50% 50%, #2B0D18 0%, #14080D 64%, #0B0609 100%)',
    border: 'rgba(255, 46, 99, 0.44)',
    shadow: '0 10px 26px -10px rgba(0,0,0,0.72), 0 0 18px -6px rgba(255, 46, 99, 0.34)',
    halo: 'radial-gradient(60% 66% at 50% 50%, rgba(255, 46, 99, 0.26) 0%, transparent 74%)',
    viewBox: '0 0 156 96',
    tubes: [
      {
        outer: '#FF2E63',
        core: '#FFE0E9',
        glowClass: 'neon-pink-svg',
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
        outer: '#FFD166',
        core: '#FFF9DF',
        outerWidth: 3.6,
        coreWidth: 1.35,
        glowClass: 'neon-amber-svg',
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
 * Uses Cocktails (clinking martini glasses) and Asian (Send NOODS) as the flagship references,
 * with custom dual-layer neon glass-tube artwork for every other category too.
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
      className={`relative inline-flex w-fit shrink-0 items-center justify-center overflow-hidden border align-middle ${
        compact
          ? 'rounded-[14px] px-2.5 py-1.5 sm:rounded-[16px] sm:px-3.5 sm:py-2'
          : 'rounded-[16px] px-3 py-2 sm:rounded-[18px] sm:px-4 sm:py-2.5'
      } ${className}`}
      style={{
        backgroundColor: theme.bg,
        backgroundImage: theme.radial,
        borderColor: theme.border,
        boxShadow: theme.shadow,
      }}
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
