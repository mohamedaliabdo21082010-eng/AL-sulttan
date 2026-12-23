import React, { useState } from 'react';
import { Heart } from 'lucide-react';

interface LikeBurstButtonProps {
  liked: boolean;
  count: number;
  onToggle: (e: React.MouseEvent) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  showCount?: boolean;
  className?: string;
}

const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * Inspired by Reference 02: LIKE BURST
 * - Outline heart transitions to filled burgundy/gold heart
 * - Expanding ring ripple animation
 * - 8 radial particle sparks
 * - Subtle animated counter
 */
export const LikeBurstButton: React.FC<LikeBurstButtonProps> = ({
  liked,
  count,
  onToggle,
  ariaLabel,
  size = 'sm',
  showCount = true,
  className = '',
}) => {
  const [burstKey, setBurstKey] = useState(0);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!liked) {
      setBurstKey((prev) => prev + 1);
    }
    onToggle(e);
  };

  const iconSize = size === 'md' ? 19 : 16;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={liked}
      className={`group relative inline-flex items-center gap-1.5 rounded-full border transition-all duration-200 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D] ${
        size === 'md' ? 'px-3 py-2 text-xs' : 'px-2.5 py-1.5 text-[11px]'
      } ${
        liked
          ? 'bg-[#7A141E] border-[#C9A24D]/60 text-[#FAF7F2] shadow-md shadow-[#7A141E]/25'
          : 'bg-black/45 backdrop-blur-md border-white/25 text-white hover:bg-[#7A141E]/85 hover:border-[#C9A24D]/60'
      } ${className}`}
    >
      <span className="relative flex items-center justify-center">
        {burstKey > 0 && liked && (
          <React.Fragment key={burstKey}>
            <span
              className="pointer-events-none absolute inset-[-6px] rounded-full border-2 border-[#E0BF72] animate-like-ring"
              aria-hidden="true"
            />
            {SPARK_ANGLES.map((angle, idx) => (
              <span
                key={angle}
                className="pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full animate-like-spark"
                style={
                  {
                    '--angle': `${angle}deg`,
                    backgroundColor: idx % 2 === 0 ? '#E0BF72' : '#E85D6A',
                  } as React.CSSProperties
                }
                aria-hidden="true"
              />
            ))}
          </React.Fragment>
        )}

        <Heart
          size={iconSize}
          className={`transition-transform duration-200 ${
            liked ? 'fill-[#E0BF72] text-[#E0BF72] animate-like-heart-pop' : 'text-white group-hover:scale-110'
          }`}
        />
      </span>

      {showCount && (
        <span
          key={`${count}-${liked}`}
          className="font-semibold tabular-nums leading-none animate-counter-tick min-w-[0.75rem] text-center"
        >
          {count}
        </span>
      )}
    </button>
  );
};
