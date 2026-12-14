import React from 'react';

/**
 * 1. Backlit White Circle + Vermilion Red Bowl (3D Lightbox Depth Effect)
 * Inspired by the circular illuminated ramen lightbox sign.
 */
export const RamenLightboxMark: React.FC<{ size?: number; className?: string }> = ({
  size = 34,
  className = '',
}) => (
  <span
    aria-hidden="true"
    className={`lightbox-medallion inline-grid shrink-0 place-items-center rounded-full ${className}`}
    style={{ width: size, height: size }}
  >
    <svg
      viewBox="0 0 64 64"
      width={Math.round(size * 0.78)}
      height={Math.round(size * 0.78)}
      className="block"
    >
      {/* Angled vermilion chopsticks */}
      <path d="M36 27 L52 12 L55 14.5 L39.5 28.5 Z" fill="#C4161C" />
      <path d="M39.5 28.5 L57 17.5 L59 20.5 L42.5 29.5 Z" fill="#A91116" />
      {/* Noodles + toppings peeking above rim */}
      <path
        d="M14 29 C17 24.5, 22 25, 25 27.5 C28 24, 34 23.5, 38 27 C41 24.5, 46 25, 50 29 Z"
        fill="#D79A74"
      />
      <path
        d="M17 29 C20 26.5, 24 27, 27 28.5 C30 25.8, 35 25.8, 39 28.5 C42 26.5, 45 27, 47 29 Z"
        fill="#F0C79E"
      />
      {/* Iconic deep crimson ramen bowl silhouette */}
      <path
        d="M10.5 30 H53.5 C53 43.2 44.5 51.5 38.5 53.5 L38.5 56 H25.5 L25.5 53.5 C19.5 51.5 11 43.2 10.5 30 Z"
        fill="#B9121B"
      />
      {/* Subtle glossy bowl rim highlight for 3D depth */}
      <path d="M12.5 31.8 H51.5" stroke="#DF2A34" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      {/* Crisp minimalist monogram accent on the bowl front */}
      <path
        d="M27.5 37.5 H37.5 L35.5 41.2 H32.2 L31.2 46.8 L28.4 45.8 L29.6 41.2 H27.5 Z"
        fill="#F7E4C8"
        opacity="0.92"
      />
    </svg>
  </span>
);

/**
 * 2. Neon Lips Slurping Noodles SVG (Send Noods Emblem)
 * Playful hot-pink neon lips with three wavy glowing noodle strands.
 */
export const NeonLipsNoodlesSvg: React.FC<{ width?: number; className?: string }> = ({
  width = 56,
  className = '',
}) => (
  <svg
    viewBox="0 0 88 78"
    width={width}
    height={Math.round(width * (78 / 88))}
    aria-hidden="true"
    className={`neon-pink-svg shrink-0 overflow-visible ${className}`}
  >
    {/* Upper lip */}
    <path
      d="M10 26 C18 16, 30 11, 38 15 C41 16.8, 44 19, 44 19 C44 19, 47 16.8, 50 15 C58 11, 70 16, 78 26 C67 24.5, 55 24, 44 25.5 C33 24, 21 24.5, 10 26 Z"
      fill="var(--nt-lip-fill)"
      stroke="var(--nt-pink)"
      strokeWidth="3.1"
      strokeLinejoin="round"
    />
    {/* Lower lip */}
    <path
      d="M11 27 C20 42, 33 45, 44 45 C55 45, 68 42, 77 27 C67 30.5, 55 32.5, 44 32.5 C33 32.5, 21 30.5, 11 27 Z"
      fill="var(--nt-lip-fill)"
      stroke="var(--nt-pink)"
      strokeWidth="3.1"
      strokeLinejoin="round"
    />
    {/* Open mouth dark gap */}
    <ellipse cx="44" cy="28.5" rx="13" ry="3.6" fill="var(--nt-mouth-gap)" />
    {/* Three wavy glowing noodle strands */}
    <path
      d="M39 29 C36 37, 42 44, 38.5 52 C35.5 59, 41 65, 39.5 72"
      fill="none"
      stroke="var(--nt-noodle)"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M44 29.5 C47 38, 41.5 45, 44.5 53.5 C47 61, 42.5 67, 44.5 74"
      fill="none"
      stroke="var(--nt-noodle)"
      strokeWidth="3.3"
      strokeLinecap="round"
    />
    <path
      d="M49 29 C52 36.5, 47 43.5, 50 51 C52.5 58, 47.5 64, 49.5 71"
      fill="none"
      stroke="var(--nt-noodle)"
      strokeWidth="3.0"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * 3. Flagship "Send Noods" Brand Wordmark (Sidebar & Mobile Header)
 * Crisp editorial red/ink in Light mode, glowing pink + cyan neon in Dark mode,
 * paired with the circular 3D backlit Ramen Lightbox medallion!
 */
export const SendNoodsWordmark: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className = '',
}) => (
  <span className={`inline-flex items-center gap-2.5 whitespace-nowrap select-none ${className}`}>
    <RamenLightboxMark size={compact ? 30 : 34} />
    <span className="inline-flex items-baseline gap-1.5 leading-none">
      <span
        className="font-neon-script wordmark-send"
        style={{ fontSize: compact ? '19px' : '21px', fontWeight: 400 }}
      >
        Send
      </span>
      <span
        className="font-neon-block wordmark-noods tracking-[0.04em] uppercase"
        style={{ fontSize: compact ? '18px' : '20px', fontWeight: 700 }}
      >
        NOODS
      </span>
    </span>
  </span>
);

/**
 * 4. Crossroads-Inspired Crossed Chef's Knives Crest (Plant-Based Kitchen Emblem)
 */
export const CrossedKnivesCrest: React.FC<{ size?: number; className?: string; color?: string }> = ({
  size = 28,
  className = '',
  color = 'currentColor',
}) => (
  <svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    {/* Back knife (top-right to bottom-left) */}
    <path
      d="M52 10 C42 18, 33 28, 25 38 L22.5 36.5 C21 38.5, 19.5 41, 14 48 C11.5 51.2, 13.5 54.5, 16.8 53 C20 51.5, 22.5 47.5, 26 44.5 L28 46 C37 36, 46 25, 54 11.5 Z"
      fill={color}
      opacity="0.92"
    />
    {/* Crisp separation gap for overlapping blades */}
    <path
      d="M12 10 C22 18, 31 28, 39 38 L41.5 36.5 C43 38.5, 44.5 41, 50 48 C52.5 51.2, 50.5 54.5, 47.2 53 C44 51.5, 41.5 47.5, 38 44.5 L36 46 C27 36, 18 25, 10 11.5 Z"
      fill={color}
      stroke="var(--surface)"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * 5. Deadpan Backlit Signboard Plaque ("It's a bar.", witty empty states)
 */
export const LightboxPlaque: React.FC<{
  children: React.ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}> = ({ children, size = 'md', className = '' }) => (
  <span
    className={`plaque-sign inline-flex items-center justify-center rounded-[5px] font-mono-num font-semibold tracking-[-0.01em] ${
      size === 'sm' ? 'px-3 py-1 text-[12.5px]' : 'px-5 py-1.5 text-[16px] sm:text-[18px]'
    } ${className}`}
  >
    {children}
  </span>
);

/**
 * 6. Cocktails Hand-Drawn Ink Plaque
 * Editorial monoline black-ink drawing of two hands clinking martini glasses.
 */
export const CocktailsNeonBarBanner: React.FC<{
  compact?: boolean;
}> = ({ compact = false }) => (
  <span
    className={`sketch-plaque relative inline-flex w-fit shrink-0 items-center justify-center gap-2 overflow-hidden border align-middle ${
      compact
        ? 'rounded-[14px] px-2.5 py-1.5 sm:rounded-[16px] sm:px-3 sm:py-1.5'
        : 'rounded-[16px] px-3 py-1.5 sm:rounded-[18px] sm:px-3.5 sm:py-2'
    }`}
  >
    <img
      src="/assets/sketches/cocktails.jpg"
      alt=""
      aria-hidden="true"
      className={`ink-sketch shrink-0 ${
        compact ? 'h-[40px] w-[40px] sm:h-[48px] sm:w-[48px]' : 'h-[48px] w-[48px] sm:h-[56px] sm:w-[56px]'
      }`}
    />
    <span className="inline-flex flex-col items-start leading-none">
      <span
        className={`font-neon-script leading-none ${
          compact ? 'text-[16px] sm:text-[18px]' : 'text-[18px] sm:text-[21px]'
        }`}
        style={{ color: 'var(--ink)' }}
      >
        Thirsty?
      </span>
      <span
        className="mt-0.5 text-[10px] font-bold tracking-[0.12em] uppercase"
        style={{ color: 'var(--ink-3)' }}
      >
        BAR MENU
      </span>
    </span>
  </span>
);

/**
 * 7. "Send NOODS" Hand-Drawn Ink Plaque (Asian / Noodles Category Emblem)
 */
export const SendNoodsHeroBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span
    className={`sketch-plaque relative inline-flex w-fit shrink-0 items-center justify-center gap-2 overflow-hidden border align-middle ${
      compact
        ? 'rounded-[14px] px-2.5 py-1.5 sm:rounded-[16px] sm:px-3 sm:py-1.5'
        : 'rounded-[16px] px-3 py-1.5 sm:rounded-[18px] sm:px-3.5 sm:py-2'
    }`}
  >
    <img
      src="/assets/sketches/asian.jpg"
      alt=""
      aria-hidden="true"
      className={`ink-sketch shrink-0 ${
        compact ? 'h-[40px] w-[40px] sm:h-[48px] sm:w-[48px]' : 'h-[48px] w-[48px] sm:h-[56px] sm:w-[56px]'
      }`}
    />
    <span className="inline-flex flex-col items-start leading-none">
      <span
        className={`font-neon-script leading-none ${
          compact ? 'text-[15px] sm:text-[17px]' : 'text-[17px] sm:text-[19px]'
        }`}
        style={{ color: 'var(--ink-2)' }}
      >
        Send
      </span>
      <span
        className={`font-neon-block leading-none tracking-[0.04em] uppercase ${
          compact ? 'text-[16px] sm:text-[19px]' : 'text-[18px] sm:text-[22px]'
        }`}
        style={{ color: 'var(--ink)' }}
      >
        NOODS
      </span>
    </span>
  </span>
);

/**
 * 8. "yes, chef!" Hand-Drawn Chef's Kiss Illustration (Dish Complete Overlay)
 */
export const YesChefNeonSign: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className = '',
}) => (
  <div className={`mb-1.5 inline-flex flex-col items-center select-none ${className}`}>
    <img
      src="/assets/sketches/yes-chef.jpg"
      alt=""
      aria-hidden="true"
      className={`ink-sketch ${compact ? 'h-[64px] w-[64px]' : 'h-[84px] w-[84px] sm:h-[96px] sm:w-[96px]'}`}
    />
    <span
      className={`font-neon-script mt-1 inline-block leading-[1.1] ${
        compact ? 'text-[26px] sm:text-[30px]' : 'text-[32px] sm:text-[38px]'
      }`}
      style={{ color: 'var(--ink)' }}
    >
      yes, chef!
    </span>
  </div>
);

/**
 * 9. Empty Cart Hand-Drawn Ink Illustration — Sad Dog Sitting & Staring Into an Open Empty Refrigerator
 */
export const SadDogEmptyFridgeNeonSign: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    role="img"
    aria-label="Hand-drawn ink illustration of a sad dog staring into an open empty refrigerator"
    className={`relative mx-auto inline-flex flex-col items-center justify-center select-none ${className}`}
  >
    <img
      src="/assets/sketches/sad-dog-fridge.jpg"
      alt="Sad dog looking into an open empty refrigerator"
      className="ink-sketch h-[156px] w-auto sm:h-[188px]"
    />
  </div>
);
