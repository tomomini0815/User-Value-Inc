import React, { useId } from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-8 h-8' }) => {
  const uid = useId().replace(/:/g, '');
  const gradRing = `uv-ring-${uid}`;
  const gradCore = `uv-core-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradRing} x1="8" y1="10" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <radialGradient id={gradCore} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </radialGradient>
      </defs>
      <path
        d="M54 24A24 24 0 1 1 39 9.5"
        stroke={`url(#${gradRing})`}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d="M46 28A15 15 0 1 1 35 17.5"
        stroke="#7dd3fc"
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.76"
      />
      <circle cx="32" cy="32" r="8.5" fill={`url(#${gradCore})`} />
      <circle cx="48" cy="14" r="3.2" fill="#e0f2fe" />
    </svg>
  );
};

interface BrandLogoProps {
  showSubline?: boolean;
  size?: 'header' | 'footer';
}

const SUBLINE_CHARS = Array.from('DIGITAL PRODUCT STUDIO');

export const BrandLogo: React.FC<BrandLogoProps> = ({
  showSubline = true,
  size = 'header',
}) => {
  const isFooter = size === 'footer';
  return (
    <span className="inline-flex items-center gap-3 md:gap-3.5 text-left">
      <BrandMark
        className={
          isFooter
            ? 'w-10 h-10 shrink-0 drop-shadow-[0_0_12px_rgba(56,189,248,0.4)]'
            : 'w-9 h-9 md:w-10 md:h-10 shrink-0 drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]'
        }
      />
      <span className="inline-flex flex-col justify-center w-fit">
        <span
          className={
            isFooter
              ? 'text-[25px] font-semibold tracking-[-0.022em] leading-none text-white whitespace-nowrap'
              : 'text-[21px] md:text-[25px] font-semibold tracking-[-0.022em] leading-none text-[#f0f9ff] whitespace-nowrap'
          }
        >
          User Value
        </span>
        {showSubline && (
          <span
            aria-label="Digital Product Studio"
            className="flex items-center justify-between w-full font-sans font-medium text-[7px] md:text-[7.5px] uppercase text-[rgba(186,230,253,0.78)] leading-none mt-[5px] select-none"
          >
            {SUBLINE_CHARS.map((ch, idx) => (
              <span key={idx} className={ch === ' ' ? 'w-[0.45em]' : undefined}>
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
