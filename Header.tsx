import React from 'react';
import {
  Globe,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  Search,
  Settings,
  ShoppingBag,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import type { Branch, ContactConfig, Language, ThemeMode } from '../types';
import { BRAND } from '../config/restaurantConfig';
import { t } from '../i18n/translations';
import { buildDirectWhatsAppUrl } from '../utils/whatsapp';
import { SultanLogo } from './SultanLogo';

interface HeaderProps {
  lang: Language;
  theme: ThemeMode;
  branches: Branch[];
  selectedBranchId: string;
  contacts: ContactConfig;
  cartCount: number;
  favoritesCount: number;
  onBranchChange: (branchId: string) => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onFocusSearch: () => void;
  onFilterFavorites: () => void;
  onOpenAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  theme,
  branches,
  selectedBranchId,
  contacts,
  cartCount,
  favoritesCount,
  onBranchChange,
  onToggleLanguage,
  onToggleTheme,
  onOpenCart,
  onFocusSearch,
  onFilterFavorites,
  onOpenAdmin,
}) => {
  const strings = t(lang);
  const waUrl = buildDirectWhatsAppUrl(
    contacts,
    lang === 'ar' ? contacts.defaultGreetingAr : contacts.defaultGreetingEn,
  );

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Address & Direct WhatsApp Strip */}
      <div className="bg-[#5c0e16] text-[#FAF7F2] border-b border-[#C9A24D]/35">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin size={14} className="text-[#E0BF72] shrink-0" />
            <span className="font-semibold truncate">
              {lang === 'ar' ? BRAND.primaryAddressBannerAr : BRAND.primaryAddressBannerEn}
            </span>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A24D] hover:bg-[#e0bf72] text-[#1E1B18] px-3 py-1 font-extrabold transition-colors shrink-0 shadow-sm"
          >
            <MessageCircle size={13} />
            <span>{strings.topWhatsappBtn}</span>
            <span className="hidden sm:inline tabular-nums opacity-85" dir="ltr">
              ({contacts.primaryWhatsApp})
            </span>
          </a>
        </div>
      </div>

      {/* Main Glass Navbar */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--glass-bg)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          {/* Logo */}
          <a href="#top" className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D] rounded-xl">
            <SultanLogo lang={lang} variant="compact" className="sm:hidden" />
            <SultanLogo lang={lang} className="hidden sm:inline-flex" />
          </a>

          {/* Desktop Center Nav Links */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-[var(--text-secondary)]">
            <a href="#top" className="hover:text-[#7A141E] dark:hover:text-[#E0BF72] transition-colors">
              {strings.nav.home}
            </a>
            <a href="#quick-mix" className="hover:text-[#7A141E] dark:hover:text-[#E0BF72] transition-colors">
              {strings.quickMix.title}
            </a>
            <a href="#menu" className="hover:text-[#7A141E] dark:hover:text-[#E0BF72] transition-colors">
              {strings.nav.menu}
            </a>
            <a href="#branches" className="hover:text-[#7A141E] dark:hover:text-[#E0BF72] transition-colors">
              {strings.nav.branches}
            </a>
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Branch Selector */}
            <div className="relative hidden md:flex items-center">
              <MapPin size={14} className="absolute start-2.5 text-[#A67F2D] dark:text-[#C9A24D] pointer-events-none" />
              <select
                value={selectedBranchId}
                onChange={(e) => onBranchChange(e.target.value)}
                aria-label={strings.checkout.branchLabel}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] ps-8 pe-3 py-2 text-xs font-bold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#C9A24D] cursor-pointer"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {lang === 'ar' ? b.nameAr : b.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Jump */}
            <button
              type="button"
              onClick={onFocusSearch}
              aria-label={strings.searchPlaceholder}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#C9A24D] transition-colors cursor-pointer"
            >
              <Search size={16} />
            </button>

            {/* Favorites */}
            <button
              type="button"
              onClick={onFilterFavorites}
              aria-label={strings.nav.favorites}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#C9A24D] transition-colors cursor-pointer"
            >
              <Heart size={16} className={favoritesCount > 0 ? 'fill-[#7A141E] text-[#7A141E] dark:fill-[#E0BF72] dark:text-[#E0BF72]' : ''} />
              {favoritesCount > 0 && (
                <span className="absolute -top-1 -end-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#7A141E] px-1 text-[10px] font-bold text-white tabular-nums">
                  {favoritesCount}
                </span>
              )}
            </button>

            {/* Language */}
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label="Switch language"
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[#C9A24D] transition-colors cursor-pointer"
            >
              <Globe size={14} className="text-[#A67F2D] dark:text-[#C9A24D]" />
              <span>{lang === 'ar' ? 'EN' : 'ع'}</span>
            </button>

            {/* Theme */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle dark or light mode"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#C9A24D] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun size={16} className="text-[#E0BF72]" /> : <Moon size={16} />}
            </button>

            {/* Admin */}
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label={strings.nav.admin}
              title={strings.nav.admin}
              className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[#7A141E] dark:hover:text-[#E0BF72] hover:border-[#C9A24D] transition-colors cursor-pointer"
            >
              <Settings size={16} />
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={strings.nav.cart}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#7A141E] hover:bg-[#8B151B] px-3 text-xs font-bold text-[#FAF7F2] shadow-md shadow-[#7A141E]/25 transition-all active:scale-95 cursor-pointer"
            >
              <ShoppingBag size={16} />
              <span className="hidden sm:inline">{strings.nav.cart}</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#C9A24D] px-1 text-[11px] font-extrabold text-[#1E1B18] tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

interface MobileBottomNavProps {
  lang: Language;
  cartCount: number;
  contacts: ContactConfig;
  onOpenCart: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  lang,
  cartCount,
  contacts,
  onOpenCart,
}) => {
  const strings = t(lang);
  const waUrl = buildDirectWhatsAppUrl(
    contacts,
    lang === 'ar' ? contacts.defaultGreetingAr : contacts.defaultGreetingEn,
  );

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[#C9A24D]/35 bg-[var(--glass-bg)] backdrop-blur-xl lg:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center px-1 py-2 text-[10px] font-bold">
        <a
          href="#top"
          className="flex flex-col items-center gap-1 text-[var(--text-secondary)] hover:text-[#7A141E] dark:hover:text-[#E0BF72]"
        >
          <Home size={18} />
          <span>{strings.nav.home}</span>
        </a>
        <a
          href="#menu"
          className="flex flex-col items-center gap-1 text-[var(--text-secondary)] hover:text-[#7A141E] dark:hover:text-[#E0BF72]"
        >
          <UtensilsCrossed size={18} />
          <span>{strings.nav.menu}</span>
        </a>
        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center gap-1 text-[#7A141E] dark:text-[#E0BF72] cursor-pointer"
        >
          <span className="relative flex h-9 w-9 -mt-4 items-center justify-center rounded-full bg-[#7A141E] text-[#FAF7F2] border-2 border-[#C9A24D] shadow-lg">
            <ShoppingBag size={17} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -end-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C9A24D] px-1 text-[10px] font-extrabold text-[#1E1B18] tabular-nums">
                {cartCount}
              </span>
            )}
          </span>
          <span>{strings.nav.cart}</span>
        </button>
        <a
          href="#branches"
          className="flex flex-col items-center gap-1 text-[var(--text-secondary)] hover:text-[#7A141E] dark:hover:text-[#E0BF72]"
        >
          <MapPin size={18} />
          <span>{strings.nav.branches}</span>
        </a>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center gap-1 text-[var(--text-secondary)] hover:text-[#7A141E] dark:hover:text-[#E0BF72]"
        >
          <Phone size={18} />
          <span>{strings.nav.contact}</span>
        </a>
      </div>
    </nav>
  );
};
