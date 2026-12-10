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
      fill="rgba(255, 110, 150, 0.28)"
      stroke="#FF4D82"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Lower lip */}
    <path
      d="M11 27 C20 42, 33 45, 44 45 C55 45, 68 42, 77 27 C67 30.5, 55 32.5, 44 32.5 C33 32.5, 21 30.5, 11 27 Z"
      fill="rgba(255, 150, 178, 0.36)"
      stroke="#FF4D82"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Open mouth dark gap */}
    <ellipse cx="44" cy="28.5" rx="13" ry="3.6" fill="#1A0910" />
    {/* Three wavy glowing white noodle strands */}
    <path
      d="M39 29 C36 37, 42 44, 38.5 52 C35.5 59, 41 65, 39.5 72"
      fill="none"
      stroke="#FFFDF7"
      strokeWidth="3.1"
      strokeLinecap="round"
    />
    <path
      d="M44 29.5 C47 38, 41.5 45, 44.5 53.5 C47 61, 42.5 67, 44.5 74"
      fill="none"
      stroke="#FFFDF7"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M49 29 C52 36.5, 47 43.5, 50 51 C52.5 58, 47.5 64, 49.5 71"
      fill="none"
      stroke="#FFFDF7"
      strokeWidth="2.9"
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
 * 6. Cocktails Dark Velvet Neon Plaque
 * Tightly-fitted glowing red clinking martini glasses neon sign on opaque dark velvet
 * with dual-transformer electric glass-tube buzz (no dead empty black band).
 */
export const CocktailsNeonBarBanner: React.FC<{
  compact?: boolean;
}> = ({ compact = false }) => {
  const leftGlassPaths = (
    <>
      {/* Left splash drop */}
      <path d="M52 24 C47 18, 40 20, 44 26 C47 29, 51 27, 52 24 Z" />
      {/* Left martini glass tilted right */}
      <path d="M58 24 C74 18, 92 31, 118 35 L86 62 L58 24 Z" />
      {/* Left stem & base */}
      <path d="M86 62 L76 92 M61 93 L91 91" />
      {/* Left hand cuff & fingers gripping stem */}
      <path d="M20 100 L52 63 C59 56, 70 54, 83 55 C95 56, 102 58, 102 62 C102 66, 94 67, 83 66 M84 66 C96 67, 103 69, 102 73 C101 76, 93 76, 82 75 M82 75 C92 76, 98 78, 96 82 C94 85, 86 85, 76 83 M43 102 L61 81" />
    </>
  );

  const rightGlassPaths = (
    <>
      {/* Right splash drop */}
      <path d="M174 16 C177 10, 184 12, 181 18 C179 22, 175 20, 174 16 Z" />
      {/* Right martini glass tilted left, clinking rims */}
      <path d="M126 37 L169 27 L157 62 L126 37 Z" />
      {/* Right olive/garnish line inside glass */}
      <path d="M141 37 L156 44" />
      {/* Right stem & base */}
      <path d="M157 62 L168 92 M153 91 L183 93" />
      {/* Right hand cuff & fingers gripping stem */}
      <path d="M228 100 L194 62 C187 55, 176 54, 162 55 C150 56, 143 58, 144 62 C145 66, 153 67, 164 66 M163 66 C151 67, 144 69, 145 73 C146 76, 154 76, 165 75 M165 75 C155 76, 149 78, 151 82 C153 85, 161 85, 171 83 M204 102 L185 81" />
    </>
  );

  return (
    <span
      className={`relative inline-flex w-fit shrink-0 items-center justify-center overflow-hidden border align-middle ${
        compact
          ? 'rounded-[14px] px-2.5 py-2 sm:rounded-[16px] sm:px-3.5 sm:py-2.5'
          : 'rounded-[16px] px-3.5 py-2 sm:rounded-[18px] sm:px-4 sm:py-2.5'
      }`}
      style={{
        backgroundColor: '#0E0A0D',
        backgroundImage:
          'radial-gradient(78% 82% at 50% 50%, #2A0C13 0%, #14090D 64%, #0B080B 100%)',
        borderColor: 'rgba(255, 50, 68, 0.42)',
        boxShadow: '0 10px 26px -10px rgba(0, 0, 0, 0.72), 0 0 18px -6px rgba(255, 30, 52, 0.35)',
      }}
    >
      {/* Subtle ambient crimson wall halo pulsing with the buzzing tubes */}
      <span
        aria-hidden="true"
        className="neon-wall-halo pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(72% 76% at 50% 50%, rgba(255, 30, 52, 0.28) 0%, rgba(255, 20, 42, 0.06) 58%, transparent 82%)',
        }}
      />
      {/* Dual-layer true neon glass tube SVG: outer vivid red halo + white-hot inner filament */}
      <svg
        viewBox="12 6 226 102"
        className={`neon-red-svg relative z-10 block overflow-visible ${
          compact ? 'h-[38px] w-auto sm:h-[48px]' : 'h-[44px] w-auto sm:h-[52px]'
        }`}
        fill="none"
        aria-hidden="true"
      >
        <g className="neon-buzz">
          <g stroke="#FF1E2D" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round">
            {leftGlassPaths}
          </g>
          <g stroke="#FFD8DB" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            {leftGlassPaths}
          </g>
        </g>
        <g className="neon-buzz-alt">
          <g stroke="#FF1E2D" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round">
            {rightGlassPaths}
          </g>
          <g stroke="#FFD8DB" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            {rightGlassPaths}
          </g>
        </g>
      </svg>
    </span>
  );
};

/**
 * 7. "Send NOODS" Neon Sign Plaque (Asian / Noodles Category Emblem)
 * Tightly framed around the buzzing neon artwork (no dead empty black band).
 */
export const SendNoodsHeroBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span
    className={`relative inline-flex w-fit shrink-0 items-center justify-center overflow-hidden border align-middle ${
      compact
        ? 'rounded-[14px] px-2.5 py-1.5 sm:rounded-[16px] sm:px-3.5 sm:py-2'
        : 'rounded-[16px] px-3.5 py-2 sm:rounded-[18px] sm:px-4.5 sm:py-2.5'
    }`}
    style={{
      backgroundColor: '#100907',
      backgroundImage:
        'radial-gradient(78% 85% at 50% 50%, #2D150E 0%, #160B08 66%, #0C0605 100%)',
      borderColor: 'rgba(255, 77, 130, 0.42)',
      boxShadow: '0 10px 26px -10px rgba(0, 0, 0, 0.72), 0 0 18px -6px rgba(255, 46, 118, 0.3)',
    }}
  >
    {/* Ambient pink + cyan wall halo shimmering behind the tubes */}
    <span
      aria-hidden="true"
      className="neon-wall-halo pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(56% 62% at 38% 36%, rgba(255, 46, 118, 0.26) 0%, transparent 74%), radial-gradient(62% 62% at 58% 72%, rgba(0, 229, 212, 0.18) 0%, transparent 76%)',
      }}
    />
    <span className="relative z-10 inline-flex flex-col items-center leading-none">
      <span className="flex items-end gap-1.5">
        <span className="neon-buzz inline-block">
          <span
            className={`font-neon-script neon-pink-text inline-block -rotate-6 leading-none ${
              compact ? 'text-[17px] sm:text-[20px]' : 'text-[20px] sm:text-[23px]'
            }`}
          >
            Send
          </span>
        </span>
        <NeonLipsNoodlesSvg width={compact ? 25 : 30} className="neon-buzz-alt -mb-1.5" />
      </span>
      <span
        className={`font-neon-block neon-cyan-text neon-buzz-alt -mt-0.5 leading-none tracking-[0.06em] uppercase ${
          compact ? 'text-[19px] sm:text-[22px]' : 'text-[22px] sm:text-[26px]'
        }`}
        style={{ animationDelay: '0ms, -2.4s' }}
      >
        NOODS
      </span>
    </span>
  </span>
);

/**
 * 8. "yes, chef!" Neon Celebration Sign (Dish Complete Overlay)
 * Inspired by the Howlin' Ray's hot-crimson neon cursive script on dark grid.
 */
export const YesChefNeonSign: React.FC<{ compact?: boolean; className?: string }> = ({
  compact = false,
  className = '',
}) => (
  <div
    className={`neon-buzz mb-1.5 inline-flex flex-col items-center select-none ${className}`}
  >
    <span
      className={`font-neon-script neon-pink-text inline-block -rotate-2 leading-[1.15] ${
        compact ? 'text-[30px] sm:text-[36px]' : 'text-[38px] sm:text-[46px]'
      }`}
    >
      yes, chef!
    </span>
  </div>
);
