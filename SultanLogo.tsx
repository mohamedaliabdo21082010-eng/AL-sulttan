import React from 'react';
import type { Language } from '../types';

interface SultanLogoProps {
  lang: Language;
  variant?: 'default' | 'light' | 'compact';
  className?: string;
}

export const SultanLogo: React.FC<SultanLogoProps> = ({
  lang,
  variant = 'default',
  className = '',
}) => {
  const isLight = variant === 'light';
  const isCompact = variant === 'compact';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`relative flex items-center justify-center rounded-xl shrink-0 border transition-transform duration-300 ${
          isCompact ? 'h-9 w-9' : 'h-11 w-11'
        } ${
          isLight
            ? 'bg-[#5c0e16]/80 border-[#C9A24D]/60 shadow-lg shadow-black/20'
            : 'bg-[#7A141E] border-[#C9A24D]/65 shadow-md shadow-[#7A141E]/25'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 64 64"
          className={isCompact ? 'h-6 w-6' : 'h-7 w-7'}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M14 42L10 23L23 31L32 16L41 31L54 23L50 42H14Z"
            stroke="#C9A24D"
            strokeWidth="2.8"
            strokeLinejoin="round"
            fill="#C9A24D"
            fillOpacity="0.22"
          />
          <rect x="14" y="46" width="36" height="4" rx="2" fill="#C9A24D" />
          <circle cx="32" cy="12" r="2.8" fill="#FAF7F2" />
          <circle cx="10" cy="20" r="2" fill="#E0BF72" />
          <circle cx="54" cy="20" r="2" fill="#E0BF72" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${
            isCompact ? 'text-lg' : 'text-xl'
          } ${isLight ? 'text-[#FAF7F2]' : 'text-[var(--text-primary)]'}`}
        >
          {lang === 'ar' ? 'السلطان' : 'ALSULTAN'}
        </span>
        <span
          className={`font-semibold tracking-[0.22em] uppercase mt-1 ${
            isCompact ? 'text-[9px]' : 'text-[10px]'
          } ${isLight ? 'text-[#E0BF72]' : 'text-[#A67F2D] dark:text-[#C9A24D]'}`}
        >
          {lang === 'ar' ? 'ALSULTAN' : 'السلطان'}
        </span>
      </div>
    </div>
  );
};
