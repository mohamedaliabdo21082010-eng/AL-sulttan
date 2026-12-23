import React, { useState } from 'react';
import { Eye, Flame, Plus, Sparkles } from 'lucide-react';
import type { Language, MenuItem } from '../types';
import { formatCurrency } from '../utils/whatsapp';
import { t } from '../i18n/translations';
import { LikeBurstButton } from './LikeBurstButton';

interface ProductCardProps {
  item: MenuItem;
  lang: Language;
  liked: boolean;
  likeCount: number;
  onToggleLike: (itemId: string) => void;
  onOpenDetails: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  highlightBadge?: 'sultan_pick' | 'complete_meal' | 'best_seller';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  item,
  lang,
  liked,
  likeCount,
  onToggleLike,
  onOpenDetails,
  onQuickAdd,
  highlightBadge,
}) => {
  const strings = t(lang);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const minPrice = Math.min(...item.options.map((opt) => opt.price));
  const hasMultipleOptions = item.options.length > 1;
  const hasAddons = Boolean(item.addonGroupId);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 4, ry: x * 4 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const primaryLabel = lang === 'ar' ? item.nameAr : item.nameEn || item.nameAr;
  const secondaryLabel = lang === 'ar' ? item.nameEn : item.nameAr;
  const description = lang === 'ar' ? item.descriptionAr : item.descriptionEn;

  const badgeLabel =
    highlightBadge === 'sultan_pick'
      ? strings.quickMix.sultanPick
      : highlightBadge === 'complete_meal'
        ? strings.quickMix.completeMeal
        : highlightBadge === 'best_seller'
          ? strings.menu.filters.bestSeller
          : null;

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onOpenDetails(item)}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className={`tilt-card group relative flex flex-col overflow-hidden rounded-2xl border bg-[var(--bg-surface)] border-[var(--border-subtle)] shadow-[var(--shadow-card)] hover:border-[#C9A24D]/55 hover:shadow-[var(--shadow-elevated)] cursor-pointer ${
        !item.available ? 'opacity-75' : ''
      }`}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#1e1a17]">
        <img
          src={item.image}
          alt={primaryLabel}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
          aria-hidden="true"
        />

        {/* Badges */}
        <div className="absolute top-3 start-3 flex flex-wrap gap-1.5 max-w-[70%]">
          {badgeLabel && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#7A141E]/95 border border-[#C9A24D]/65 px-2.5 py-1 text-[11px] font-bold text-[#FAF7F2] shadow">
              {highlightBadge === 'sultan_pick' ? (
                <Sparkles size={11} className="text-[#E0BF72]" />
              ) : (
                <Flame size={11} className="text-[#E0BF72]" />
              )}
              {badgeLabel}
            </span>
          )}
          {!item.available && (
            <span className="inline-flex items-center rounded-full bg-[#1E1B18]/90 border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-[#E0BF72]">
              {strings.menu.unavailable}
            </span>
          )}
        </div>

        {/* Like Burst Button */}
        <div className="absolute top-3 end-3 z-10">
          <LikeBurstButton
            liked={liked}
            count={likeCount}
            onToggle={() => onToggleLike(item.id)}
            ariaLabel={`${liked ? 'Remove from' : 'Add to'} favorites: ${primaryLabel}`}
          />
        </div>

        {/* Price Pill */}
        <div className="absolute bottom-3 start-3 flex items-baseline gap-1.5 rounded-full bg-[#1E1B18]/85 backdrop-blur-md border border-[#C9A24D]/45 px-3 py-1.5 text-[#FAF7F2]">
          {hasMultipleOptions && (
            <span className="text-[10px] font-medium text-[#E0BF72]">
              {strings.menu.startsFrom}
            </span>
          )}
          <span className="text-sm font-extrabold tabular-nums">
            {formatCurrency(minPrice, lang)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5">
          <h3 className="font-display text-base font-bold leading-snug text-[var(--text-primary)] group-hover:text-[#7A141E] dark:group-hover:text-[#E0BF72] transition-colors line-clamp-1">
            {primaryLabel}
          </h3>
          {secondaryLabel && (
            <p className="text-[11px] font-medium text-[var(--text-muted)] line-clamp-1 mt-0.5">
              {secondaryLabel}
            </p>
          )}
        </div>

        <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2 mb-4 flex-1">
          {description}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            disabled={!item.available}
            onClick={(e) => {
              e.stopPropagation();
              if (hasMultipleOptions || hasAddons) {
                onOpenDetails(item);
              } else {
                onQuickAdd(item);
              }
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7A141E] hover:bg-[#8B151B] disabled:opacity-45 disabled:cursor-not-allowed px-3 py-2.5 text-xs font-bold text-[#FAF7F2] transition-all active:scale-[0.98] cursor-pointer shadow-sm"
          >
            <Plus size={15} />
            <span>{strings.menu.addToCart}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(item);
            }}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--border-gold)] bg-transparent hover:bg-[#C9A24D]/12 px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
            aria-label={`${strings.menu.details}: ${primaryLabel}`}
          >
            <Eye size={14} className="text-[#A67F2D] dark:text-[#C9A24D]" />
            <span className="hidden sm:inline">{strings.menu.details}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
