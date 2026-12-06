export function MiniPlantPot3D() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 flex items-end justify-end pr-2 pb-[2px] overflow-hidden"
      style={{ perspective: '140px' }}
    >
      <span
        className="w-7 h-7 flex items-end justify-center origin-bottom opacity-60 transition-transform duration-300 ease-out group-hover:opacity-90 group-hover:[transform:rotateX(10deg)_rotateY(-16deg)_scale(1.08)_translateY(-1px)]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <svg
          viewBox="0 0 36 36"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          <defs>
            <linearGradient id="hydrovaPotBody" x1="8" y1="22" x2="28" y2="33" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--cream)" stopOpacity="0.95" />
              <stop offset="48%" stopColor="var(--accent-gold)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="var(--ink)" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="hydrovaPotRim" x1="6" y1="20" x2="30" y2="23" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--cream)" />
              <stop offset="55%" stopColor="var(--accent-gold)" />
              <stop offset="100%" stopColor="var(--green-900)" />
            </linearGradient>
            <linearGradient id="hydrovaLeafLeft" x1="7" y1="9" x2="18" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--cream)" stopOpacity="0.82" />
              <stop offset="52%" stopColor="var(--green-700)" />
              <stop offset="100%" stopColor="var(--green-900)" />
            </linearGradient>
            <linearGradient id="hydrovaLeafCenter" x1="15" y1="4" x2="22" y2="19" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--cream)" stopOpacity="0.92" />
              <stop offset="42%" stopColor="var(--green-700)" />
              <stop offset="100%" stopColor="var(--green-600)" />
            </linearGradient>
            <linearGradient id="hydrovaLeafRight" x1="18" y1="10" x2="29" y2="21" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--accent-gold)" stopOpacity="0.72" />
              <stop offset="45%" stopColor="var(--green-600)" />
              <stop offset="100%" stopColor="var(--green-900)" />
            </linearGradient>
          </defs>

          {/* Subtle recessed base contact shadow strictly within SVG bounds */}
          <ellipse cx="18" cy="33.5" rx="7.5" ry="1.6" fill="var(--ink)" fillOpacity="0.45" />

          {/* Back / Right 3D Leaf */}
          <path
            d="M18.2 19.5 C19.5 13.5, 25.2 9.8, 28.8 11.4 C27.2 15.8, 23.2 18.8, 18.2 19.5 Z"
            fill="url(#hydrovaLeafRight)"
            stroke="var(--cream)"
            strokeOpacity="0.28"
            strokeWidth="0.4"
          />

          {/* Left 3D Leaf */}
          <path
            d="M17.6 19.8 C12.4 18.5, 8.2 15.1, 7.2 10.6 C11.4 9.5, 16.2 13.4, 17.6 19.8 Z"
            fill="url(#hydrovaLeafLeft)"
            stroke="var(--cream)"
            strokeOpacity="0.32"
            strokeWidth="0.4"
          />

          {/* Center Tall Crown Leaf */}
          <path
            d="M18 20.5 C14.5 14.5, 15.2 7.2, 18.4 4.4 C21.5 7.5, 21.6 14.8, 18 20.5 Z"
            fill="url(#hydrovaLeafCenter)"
            stroke="var(--cream)"
            strokeOpacity="0.38"
            strokeWidth="0.45"
          />
          <path
            d="M18.1 19.5 L18.3 7.4"
            stroke="var(--cream)"
            strokeOpacity="0.45"
            strokeWidth="0.45"
            strokeLinecap="round"
          />

          {/* Stem */}
          <path
            d="M18 22.2 L18 17.6"
            stroke="var(--green-700)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* 3D Cylindrical Tapered Pot Body */}
          <path
            d="M10.8 22.4 L25.2 22.4 L23.1 32.8 C22.9 33.4, 20.8 33.9, 18 33.9 C15.2 33.9, 13.1 33.4, 12.9 32.8 Z"
            fill="url(#hydrovaPotBody)"
          />

          {/* Recessed Soil Cavity */}
          <ellipse cx="18" cy="21.9" rx="7.6" ry="1.9" fill="var(--ink)" />

          {/* 3D Pot Lip / Rim Ring */}
          <ellipse
            cx="18"
            cy="22.1"
            rx="8.4"
            ry="2.2"
            fill="none"
            stroke="url(#hydrovaPotRim)"
            strokeWidth="1.5"
          />
          <path
            d="M10.4 22.6 C12.6 24.1, 23.4 24.1, 25.6 22.6"
            stroke="var(--cream)"
            strokeOpacity="0.45"
            strokeWidth="0.55"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </span>
  );
}
