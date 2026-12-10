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
      className={`neon-plaque relative inline-flex w-fit shrink-0 items-center justify-center overflow-hidden border align-middle ${
        compact
          ? 'rounded-[14px] px-2.5 py-2 sm:rounded-[16px] sm:px-3.5 sm:py-2.5'
          : 'rounded-[16px] px-3.5 py-2 sm:rounded-[18px] sm:px-4 sm:py-2.5'
      }`}
    >
      {/* Subtle ambient crimson wall halo pulsing with the buzzing tubes */}
      <span
        aria-hidden="true"
        className="neon-wall-halo pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(72% 76% at 50% 50%, rgba(255, 30, 52, 0.18) 0%, rgba(255, 20, 42, 0.04) 58%, transparent 82%)',
        }}
      />
      {/* Dual-layer true neon glass tube SVG: outer vivid red halo + crisp inner filament */}
      <svg
        viewBox="12 6 226 102"
        className={`neon-red-svg relative z-10 block overflow-visible ${
          compact ? 'h-[38px] w-auto sm:h-[48px]' : 'h-[44px] w-auto sm:h-[52px]'
        }`}
        fill="none"
        aria-hidden="true"
      >
        <g className="neon-buzz">
          <g stroke="var(--nt-red)" strokeWidth="5.0" strokeLinecap="round" strokeLinejoin="round">
            {leftGlassPaths}
          </g>
          <g stroke="var(--nt-red-core)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {leftGlassPaths}
          </g>
        </g>
        <g className="neon-buzz-alt">
          <g stroke="var(--nt-red)" strokeWidth="5.0" strokeLinecap="round" strokeLinejoin="round">
            {rightGlassPaths}
          </g>
          <g stroke="var(--nt-red-core)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {rightGlassPaths}
          </g>
        </g>
      </svg>
    </span>
  );
};

/**
 * 7. "Send NOODS" Neon Sign Plaque (Asian / Noodles Category Emblem)
 * Theme-aware: crisp white in Light mode, deep obsidian in Dark mode.
 */
export const SendNoodsHeroBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span
    className={`neon-plaque relative inline-flex w-fit shrink-0 items-center justify-center overflow-hidden border align-middle ${
      compact
        ? 'rounded-[14px] px-2.5 py-1.5 sm:rounded-[16px] sm:px-3.5 sm:py-2'
        : 'rounded-[16px] px-3.5 py-2 sm:rounded-[18px] sm:px-4.5 sm:py-2.5'
    }`}
  >
    {/* Ambient pink + cyan wall halo shimmering behind the tubes */}
    <span
      aria-hidden="true"
      className="neon-wall-halo pointer-events-none absolute inset-0"
      style={{
        background:
          'radial-gradient(56% 62% at 38% 36%, rgba(255, 46, 118, 0.16) 0%, transparent 74%), radial-gradient(62% 62% at 58% 72%, rgba(0, 212, 200, 0.13) 0%, transparent 76%)',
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

/**
 * 9. Empty Cart Neon Sign — Sad Dog Sitting & Staring Into an Open Empty Refrigerator
 * Styled in the exact "Send NOODS" hot-pink + electric-cyan neon palette with dual-transformer buzz.
 */
export const SadDogEmptyFridgeNeonSign: React.FC<{ className?: string }> = ({ className = '' }) => {
  const sadDogPaths = (
    <>
      {/* Expressive puppy head looking right & slightly up at the empty fridge */}
      <path d="M74 68 C73 53, 86 44, 100 47 C110 49, 114 57, 115 62 L126 65 C129 66, 129 72, 124 75 L112 77 C108 79, 104 80, 100 80" />
      {/* Sad floppy droopy ear hanging low along the cheek */}
      <path d="M87 56 C78 58, 72 68, 74 80 C76 86, 83 86, 86 80 C89 74, 89 64, 89 59" />
      {/* Sad puppy eyebrow sloping DOWN toward the ear (wistful puppy-dog eyes, never angry!) */}
      <path d="M98 59 C101 57, 105 55, 108 55" />
      <circle cx="105" cy="63" r="1.9" />
      <circle cx="126.5" cy="67" r="1.9" />
      {/* Gentle sad downturned pout */}
      <path d="M113 75 C115 73.5, 118 73.5, 120 75.5" />
      {/* Curved sitting back + tucked hind haunch resting on the floor */}
      <path d="M76 81 C63 90, 56 104, 58 119 C59 126, 65 130, 74 130 H88" />
      {/* Tucked hind thigh curve & paw */}
      <path d="M74 108 C83 108, 88 115, 86 125 C85 129, 89 130, 94 130" />
      {/* Front chest + straight front leg & little paw */}
      <path d="M106 81 C108 93, 106 109, 105 126 C105 129, 109 130, 115 130" />
      <path d="M97 95 L97 127" />
      {/* Sad drooping tail resting low on the floor */}
      <path d="M58 122 C48 124, 41 128, 34 125" />
    </>
  );

  const emptyFridgePaths = (
    <>
      {/* Retro-rounded refrigerator outer body */}
      <rect x="164" y="18" width="66" height="112" rx="9" />
      {/* Top freezer section door (closed) + small handle */}
      <path d="M164 46 H230" />
      <path d="M174 30 V38" />
      {/* Open fridge interior cavity (completely empty shelves!) */}
      <path d="M171 68 H223" />
      <path d="M171 89 H223" />
      <path d="M171 110 H223" />
      {/* Swung-open fridge door angled outward to the right */}
      <path d="M230 46 L262 56 V136 L230 130" />
      {/* Empty door racks on the open door */}
      <path d="M237 74 L256 79" />
      <path d="M237 98 L256 103" />
      <path d="M237 118 L256 123" />
      {/* Empty little dog bowl sitting between the dog and the open fridge */}
      <path d="M126 122 H152 L149 130 H129 L126 122 Z" />
      {/* Subtle neon floor line */}
      <path d="M26 135 H226" />
    </>
  );

  const coldLightPaths = (
    <>
      {/* Glowing interior fridge ceiling bulb + delicate light rays inside the empty fridge */}
      <path d="M192 48 C192 53, 202 53, 202 48" />
      <path d="M186 55 L182 59" />
      <path d="M197 56 V61" />
      <path d="M208 55 L212 59" />
      {/* Single tiny glistening puppy teardrop under the sad eye */}
      <path d="M107 69 C105.5 71.5, 108.5 71.5, 107 69 Z" />
    </>
  );

  return (
    <div
      aria-label="Neon sign of a sad dog looking at an open empty refrigerator"
      className={`neon-plaque relative inline-flex w-fit max-w-full items-center justify-center overflow-hidden rounded-[20px] border px-5 py-4 sm:px-8 sm:py-5 ${className}`}
    >
      {/* Send NOODS dual-color ambient wall halo: hot-pink behind pup, icy cyan spilling from fridge */}
      <div
        aria-hidden="true"
        className="neon-wall-halo pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(46% 72% at 32% 62%, rgba(255, 46, 136, 0.24) 0%, transparent 74%), radial-gradient(54% 82% at 72% 54%, rgba(0, 229, 212, 0.24) 0%, transparent 76%)',
        }}
      />
      <svg
        viewBox="18 10 256 134"
        className="relative z-10 block h-[116px] w-auto max-w-full overflow-visible sm:h-[138px]"
        fill="none"
        aria-hidden="true"
      >
        {/* Soft cold light cone spilling from the open fridge toward the sad pup */}
        <polygon
          points="164,48 118,128 164,128"
          fill="url(#fridge-cold-glow)"
          opacity="0.45"
        />
        <defs>
          <linearGradient id="fridge-cold-glow" x1="164" y1="88" x2="118" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00E5D4" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#00E5D4" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Open Empty Refrigerator — Electric Cyan Neon (Transformer 1) */}
        <g className="neon-cyan-svg neon-buzz">
          <g stroke="var(--nt-cyan)" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round">
            {emptyFridgePaths}
          </g>
          <g stroke="var(--nt-cyan-core)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            {emptyFridgePaths}
          </g>
        </g>

        {/* Cold interior bulb & light rays — Glowing White-Cyan */}
        <g className="neon-cyan-svg neon-buzz" style={{ animationDelay: '0ms, -1.2s' }}>
          <g stroke="#FFFDF7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.92">
            {coldLightPaths}
          </g>
        </g>

        {/* Sad Dog Sitting & Staring — Hot Pink Neon (Transformer 2) */}
        <g className="neon-pink-svg neon-buzz-alt">
          <g stroke="var(--nt-pink)" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
            {sadDogPaths}
          </g>
          <g stroke="var(--nt-pink-core)" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
            {sadDogPaths}
          </g>
        </g>
      </svg>
    </div>
  );
};
