import React from 'react';
import { Sparkles } from 'lucide-react';
import type { Language, MenuItem } from '../types';
import { t } from '../i18n/translations';
import { ProductCard } from './ProductCard';

interface QuickMixSectionProps {
  lang: Language;
  items: MenuItem[];
  favorites: string[];
  likeCounts: Record<string, number>;
  onToggleLike: (itemId: string) => void;
  onOpenDetails: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export const QuickMixSection: React.FC<QuickMixSectionProps> = ({
  lang,
  items,
  favorites,
  likeCounts,
  onToggleLike,
  onOpenDetails,
  onQuickAdd,
}) => {
  const strings = t(lang);

  // Strictly displays real combos/meals from the actual menu (zero invented items or prices!)
  const quickItems = items.filter((item) => !item.hidden && item.quickMixBadge);

  if (quickItems.length === 0) return null;

  return (
    <section
      id="quick-mix"
      className="relative py-16 sm:py-20 bg-[var(--bg-surface-alt)] border-b border-[var(--border-subtle)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#7A141E]/10 dark:bg-[#C9A24D]/15 border border-[#C9A24D]/40 px-3 py-1 text-xs font-bold text-[#7A141E] dark:text-[#E0BF72] mb-3">
              <Sparkles size={13} />
              <span>{strings.quickMix.eyebrow}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[var(--text-primary)]">
              {strings.quickMix.title}
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)] max-w-2xl">
              {strings.quickMix.subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {quickItems.map((item) => (
            <ProductCard
              key={item.id}
              item={item}
              lang={lang}
              liked={favorites.includes(item.id)}
              likeCount={likeCounts[item.id] ?? (favorites.includes(item.id) ? 1 : 0)}
              onToggleLike={onToggleLike}
              onOpenDetails={onOpenDetails}
              onQuickAdd={onQuickAdd}
              highlightBadge={item.quickMixBadge}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
