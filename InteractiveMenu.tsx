import React, { useMemo, useRef } from 'react';
import {
  Flame,
  Heart,
  Info,
  Search,
  Sparkles,
  Tag,
  Utensils,
  X,
} from 'lucide-react';
import type { CategoryId, Language, MenuCategory, MenuItem } from '../types';
import { t } from '../i18n/translations';
import { ProductCard } from './ProductCard';

export type MenuFilterKey =
  | 'all'
  | 'under100'
  | 'meals'
  | 'vegetarian'
  | 'cheese'
  | 'favorites'
  | 'bestSeller';

interface InteractiveMenuProps {
  lang: Language;
  categories: MenuCategory[];
  items: MenuItem[];
  activeCategory: CategoryId | 'all';
  activeFilter: MenuFilterKey;
  searchQuery: string;
  favorites: string[];
  likeCounts: Record<string, number>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onCategoryChange: (cat: CategoryId | 'all') => void;
  onFilterChange: (filter: MenuFilterKey) => void;
  onSearchChange: (q: string) => void;
  onToggleLike: (itemId: string) => void;
  onOpenDetails: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export const InteractiveMenu: React.FC<InteractiveMenuProps> = ({
  lang,
  categories,
  items,
  activeCategory,
  activeFilter,
  searchQuery,
  favorites,
  likeCounts,
  searchInputRef,
  onCategoryChange,
  onFilterChange,
  onSearchChange,
  onToggleLike,
  onOpenDetails,
  onQuickAdd,
}) => {
  const strings = t(lang);
  const categoryBarRef = useRef<HTMLDivElement>(null);

  const visibleItems = useMemo(() => items.filter((item) => !item.hidden), [items]);
  const hasRealSalesData = useMemo(
    () => visibleItems.some((item) => (item.salesCount ?? 0) > 0),
    [visibleItems],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return visibleItems.filter((item) => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) {
        return false;
      }

      if (q) {
        const haystack = [
          item.nameAr,
          item.nameEn ?? '',
          item.descriptionAr,
          item.descriptionEn,
          categories.find((c) => c.id === item.categoryId)?.nameAr ?? '',
          categories.find((c) => c.id === item.categoryId)?.nameEn ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      const minPrice = Math.min(...item.options.map((o) => o.price));
      switch (activeFilter) {
        case 'under100':
          return minPrice < 100;
        case 'meals':
          return item.tags.includes('meal') || item.categoryId === 'grill-meals';
        case 'vegetarian':
          return item.tags.includes('vegetarian');
        case 'cheese':
          return item.tags.includes('cheese');
        case 'favorites':
          return favorites.includes(item.id);
        case 'bestSeller':
          return hasRealSalesData && (item.salesCount ?? 0) > 0;
        default:
          return true;
      }
    });
  }, [visibleItems, activeCategory, searchQuery, activeFilter, favorites, categories, hasRealSalesData]);

  const sortedItems = useMemo(() => {
    if (activeFilter === 'bestSeller' && hasRealSalesData) {
      return [...filteredItems].sort((a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0));
    }
    return filteredItems;
  }, [filteredItems, activeFilter, hasRealSalesData]);

  const groupedByCategory = useMemo(() => {
    const map = new Map<CategoryId, MenuItem[]>();
    sortedItems.forEach((item) => {
      const list = map.get(item.categoryId) ?? [];
      list.push(item);
      map.set(item.categoryId, list);
    });
    return map;
  }, [sortedItems]);

  const filterChips: { key: MenuFilterKey; label: string; icon?: React.ReactNode }[] = [
    { key: 'all', label: strings.menu.filters.all },
    { key: 'under100', label: strings.menu.filters.under100, icon: <Tag size={13} /> },
    { key: 'meals', label: strings.menu.filters.meals, icon: <Utensils size={13} /> },
    { key: 'vegetarian', label: strings.menu.filters.vegetarian, icon: <Sparkles size={13} /> },
    { key: 'cheese', label: strings.menu.filters.cheese, icon: <Flame size={13} /> },
    { key: 'favorites', label: strings.menu.filters.favorites, icon: <Heart size={13} /> },
    { key: 'bestSeller', label: strings.menu.filters.bestSeller },
  ];

  const handleSelectCategory = (catId: CategoryId | 'all') => {
    onCategoryChange(catId);
    const menuEl = document.getElementById('menu-grid-anchor');
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="menu" className="py-16 sm:py-24 bg-[var(--bg-page)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#A67F2D] dark:text-[#C9A24D] mb-2">
            {strings.menu.eyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-[var(--text-primary)]">
            {strings.menu.title}
          </h2>
          <div className="royal-divider max-w-xs mx-auto mt-4">
            <span className="h-2 w-2 rotate-45 bg-[#C9A24D]" />
          </div>
        </div>

        {/* Visual Category Showcase Carousel / Grid */}
        <div
          ref={categoryBarRef}
          className="flex gap-3 overflow-x-auto no-scrollbar pb-4 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Menu Categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => handleSelectCategory('all')}
            className={`group shrink-0 relative h-24 w-28 sm:w-32 rounded-2xl overflow-hidden border transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'border-[#C9A24D] ring-2 ring-[#C9A24D]/45 shadow-lg scale-[1.02]'
                : 'border-[var(--border-subtle)] hover:border-[#C9A24D]/60'
            }`}
          >
            <img
              src="/images/food/hero-feast.jpg"
              alt={strings.menu.all}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div
              className={`absolute inset-0 flex flex-col items-center justify-end p-2.5 text-center transition-colors ${
                activeCategory === 'all'
                  ? 'bg-gradient-to-t from-[#7A141E]/95 via-[#7A141E]/55 to-black/20'
                  : 'bg-gradient-to-t from-black/85 via-black/40 to-black/15'
              }`}
            >
              <span className="text-xs font-extrabold text-[#FAF7F2]">{strings.menu.all}</span>
              <span className="text-[10px] text-[#E0BF72] tabular-nums">
                {visibleItems.length}
              </span>
            </div>
          </button>

          {categories.map((cat) => {
            const count = visibleItems.filter((item) => item.categoryId === cat.id).length;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(cat.id)}
                className={`group shrink-0 relative h-24 w-28 sm:w-36 rounded-2xl overflow-hidden border transition-all cursor-pointer ${
                  isActive
                    ? 'border-[#C9A24D] ring-2 ring-[#C9A24D]/45 shadow-lg scale-[1.02]'
                    : 'border-[var(--border-subtle)] hover:border-[#C9A24D]/60'
                }`}
              >
                <img
                  src={cat.image}
                  alt={lang === 'ar' ? cat.nameAr : cat.nameEn}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div
                  className={`absolute inset-0 flex flex-col items-center justify-end p-2 text-center transition-colors ${
                    isActive
                      ? 'bg-gradient-to-t from-[#7A141E]/95 via-[#7A141E]/55 to-black/20'
                      : 'bg-gradient-to-t from-black/85 via-black/40 to-black/15'
                  }`}
                >
                  <span className="text-xs font-extrabold text-[#FAF7F2] line-clamp-1">
                    {lang === 'ar' ? cat.nameAr : cat.nameEn}
                  </span>
                  <span className="text-[10px] text-[#E0BF72] tabular-nums">{count}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Sticky Search & Filter Toolbar */}
        <div
          id="menu-grid-anchor"
          className="scroll-mt-32 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-card)] mb-10"
        >
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-xl">
              <Search
                size={18}
                className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#A67F2D] dark:text-[#C9A24D] pointer-events-none"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={strings.searchPlaceholder}
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] ps-11 pe-10 py-3 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#C9A24D]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label={strings.menu.clearSearch}
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Result Counter */}
            <div className="flex items-center justify-between md:justify-end gap-3 text-xs font-bold text-[var(--text-secondary)]">
              <span className="rounded-full bg-[var(--bg-surface-alt)] px-3.5 py-2 tabular-nums">
                {sortedItems.length} {strings.menu.resultsCount}
              </span>
              {(activeCategory !== 'all' || activeFilter !== 'all' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    onCategoryChange('all');
                    onFilterChange('all');
                    onSearchChange('');
                  }}
                  className="text-[#7A141E] dark:text-[#E0BF72] underline underline-offset-4 cursor-pointer"
                >
                  {strings.menu.resetFilters}
                </button>
              )}
            </div>
          </div>

          {/* Filter Chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            {filterChips.map((chip) => {
              const isSelected = activeFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => onFilterChange(chip.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#7A141E] border-[#7A141E] text-[#FAF7F2] shadow-md'
                      : 'bg-[var(--bg-page)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[#C9A24D]'
                  }`}
                >
                  {chip.icon}
                  <span>{chip.label}</span>
                  {chip.key === 'favorites' && favorites.length > 0 && (
                    <span className="ms-0.5 rounded-full bg-[#C9A24D] px-1.5 py-0.5 text-[10px] font-black text-[#1E1B18] tabular-nums leading-none">
                      {favorites.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty States */}
        {activeFilter === 'bestSeller' && !hasRealSalesData ? (
          <div className="rounded-3xl border border-[#C9A24D]/45 bg-[var(--bg-surface)] p-10 text-center max-w-2xl mx-auto">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C9A24D]/15 text-[#A67F2D] dark:text-[#E0BF72]">
              <Info size={24} />
            </div>
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mb-2">
              {strings.menu.filters.bestSeller}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {strings.menu.bestSellerEmpty}
            </p>
            <button
              type="button"
              onClick={() => onFilterChange('all')}
              className="mt-5 rounded-xl bg-[#7A141E] px-5 py-2.5 text-xs font-bold text-[#FAF7F2] cursor-pointer"
            >
              {strings.menu.resetFilters}
            </button>
          </div>
        ) : sortedItems.length === 0 ? (
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center max-w-xl mx-auto">
            <p className="text-base font-bold text-[var(--text-primary)] mb-2">
              {strings.menu.noResults}
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                onFilterChange('all');
                onSearchChange('');
              }}
              className="mt-4 rounded-xl bg-[#7A141E] px-5 py-2.5 text-xs font-bold text-[#FAF7F2] cursor-pointer"
            >
              {strings.menu.resetFilters}
            </button>
          </div>
        ) : (
          /* Editorial Section-by-Section Menu Display */
          <div className="space-y-16">
            {categories.map((category) => {
              const catItems = groupedByCategory.get(category.id);
              if (!catItems || catItems.length === 0) return null;

              return (
                <div key={category.id} id={`cat-${category.id}`} className="scroll-mt-28">
                  {/* Editorial Category Banner */}
                  <div className="relative overflow-hidden rounded-3xl mb-7 min-h-[140px] sm:min-h-[168px] flex items-end border border-[#C9A24D]/35 shadow-md">
                    <img
                      src={category.image}
                      alt={lang === 'ar' ? category.nameAr : category.nameEn}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      className={`absolute inset-0 ${
                        lang === 'ar'
                          ? 'bg-gradient-to-l from-[#1E1B18]/92 via-[#5c0e16]/75 to-transparent'
                          : 'bg-gradient-to-r from-[#1E1B18]/92 via-[#5c0e16]/75 to-transparent'
                      }`}
                    />
                    <div className="relative z-10 p-5 sm:p-8 flex flex-wrap items-end justify-between gap-4 w-full">
                      <div>
                        <span className="inline-block rounded-full border border-[#C9A24D]/55 bg-black/35 backdrop-blur-sm px-3 py-1 text-[10px] font-bold text-[#E0BF72] mb-2">
                          {lang === 'ar' ? category.accentLabelAr : category.accentLabelEn}
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-black text-[#FAF7F2]">
                          {lang === 'ar' ? category.nameAr : category.nameEn}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#E7DED1] mt-1 max-w-xl">
                          {lang === 'ar' ? category.subtitleAr : category.subtitleEn}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#C9A24D] px-3.5 py-1.5 text-xs font-extrabold text-[#1E1B18] tabular-nums shadow">
                        {catItems.length} {strings.menu.resultsCount}
                      </span>
                    </div>
                  </div>

                  {/* Product Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {catItems.map((item) => (
                      <ProductCard
                        key={item.id}
                        item={item}
                        lang={lang}
                        liked={favorites.includes(item.id)}
                        likeCount={likeCounts[item.id] ?? (favorites.includes(item.id) ? 1 : 0)}
                        onToggleLike={onToggleLike}
                        onOpenDetails={onOpenDetails}
                        onQuickAdd={onQuickAdd}
                        highlightBadge={
                          hasRealSalesData && (item.salesCount ?? 0) > 0 && activeFilter === 'bestSeller'
                            ? 'best_seller'
                            : item.quickMixBadge
                        }
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
