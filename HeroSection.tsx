import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Flame, MessageCircle, ShoppingBag, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { ContactConfig, Language } from '../types';
import { t } from '../i18n/translations';
import { buildDirectWhatsAppUrl } from '../utils/whatsapp';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  lang: Language;
  contacts: ContactConfig;
  categoryCount: number;
  itemCount: number;
  branchCount: number;
  onOrderNow: () => void;
  onExploreOffers: () => void;
}

/**
 * Inspired by Reference 01: SEOUL STREET
 * Cinematic full-bleed dark editorial food showcase with subtle parallax and luxury typography.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  contacts,
  categoryCount,
  itemCount,
  branchCount,
  onOrderNow,
  onExploreOffers,
}) => {
  const strings = t(lang);
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const waUrl = buildDirectWhatsAppUrl(
    contacts,
    lang === 'ar' ? contacts.defaultGreetingAr : contacts.defaultGreetingEn,
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      if (imageRef.current) {
        gsap.to(imageRef.current, {
          yPercent: 12,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#1E1B18] text-[#FAF7F2] min-h-[78vh] lg:min-h-[84vh] flex items-center"
    >
      {/* Parallax Background Food Photograph */}
      <img
        ref={imageRef}
        src="/images/food/hero-feast.jpg"
        alt={lang === 'ar' ? 'مائدة مطعم السلطان الملكية' : 'ALSULTAN Royal Egyptian Feast'}
        className="absolute inset-0 h-full w-full object-cover scale-105"
      />

      {/* Rich Editorial Burgundy/Charcoal Gradient Overlays */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#1E1B18] via-[#3A0C12]/72 to-[#1E1B18]/65"
        aria-hidden="true"
      />
      <div
        className={`absolute inset-0 ${
          lang === 'ar'
            ? 'bg-gradient-to-l from-[#1E1B18]/95 via-[#5c0e16]/68 to-transparent'
            : 'bg-gradient-to-r from-[#1E1B18]/95 via-[#5c0e16]/68 to-transparent'
        }`}
        aria-hidden="true"
      />

      {/* Subtle Gold Frame Accent */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-7 rounded-3xl border border-[#C9A24D]/22 hidden sm:block"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-16 sm:py-24 lg:py-28">
        <div className="max-w-2xl">
          {/* Eyebrow */}
          <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#C9A24D]/50 bg-[#5c0e16]/80 backdrop-blur-md px-4 py-1.5 text-xs font-bold text-[#E0BF72] mb-6 shadow-lg">
            <Sparkles size={14} />
            <span>{strings.hero.eyebrow}</span>
          </div>

          {/* Headline */}
          <h1 className="hero-stagger font-display text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.18] tracking-tight text-[#FAF7F2]">
            {strings.hero.title}
          </h1>

          {/* Description */}
          <p className="hero-stagger mt-5 text-base sm:text-lg leading-relaxed text-[#E7DED1] max-w-xl">
            {strings.hero.subtitle}
          </p>

          {/* Primary CTAs */}
          <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOrderNow}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#C9A24D] hover:bg-[#e0bf72] px-6 py-3.5 text-sm font-extrabold text-[#1E1B18] shadow-xl shadow-black/30 transition-all active:scale-[0.98] cursor-pointer"
            >
              <ShoppingBag size={18} />
              <span>{strings.hero.orderNow}</span>
            </button>

            <a
              href="#menu"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#7A141E] hover:bg-[#8B151B] border border-[#C9A24D]/45 px-6 py-3.5 text-sm font-bold text-[#FAF7F2] shadow-lg transition-all active:scale-[0.98]"
            >
              <UtensilsCrossed size={17} />
              <span>{strings.hero.exploreMenu}</span>
            </a>

            <button
              type="button"
              onClick={onExploreOffers}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/18 backdrop-blur-md border border-white/25 px-5 py-3.5 text-sm font-bold text-[#FAF7F2] transition-all cursor-pointer"
            >
              <Flame size={17} className="text-[#E0BF72]" />
              <span>{strings.hero.offersCombo}</span>
            </button>
          </div>

          {/* Direct WhatsApp Prominent Action */}
          <div className="hero-stagger mt-5">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#E0BF72] hover:text-[#FAF7F2] transition-colors underline underline-offset-4 decoration-[#C9A24D]/60"
            >
              <MessageCircle size={16} />
              <span>{strings.topWhatsappBtn}</span>
              <span className="tabular-nums" dir="ltr">
                {contacts.primaryWhatsApp}
              </span>
            </a>
          </div>

          {/* Verified Fact Stats */}
          <div className="hero-stagger mt-10 grid grid-cols-3 gap-4 border-t border-[#C9A24D]/30 pt-6 max-w-lg">
            <div>
              <p className="font-display text-2xl sm:text-3xl font-black text-[#E0BF72] tabular-nums">
                {categoryCount}
              </p>
              <p className="text-[11px] sm:text-xs text-[#CFC5B6] mt-0.5">
                {lang === 'ar' ? 'قسم كامل' : 'Categories'}
              </p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-black text-[#E0BF72] tabular-nums">
                {itemCount}
              </p>
              <p className="text-[11px] sm:text-xs text-[#CFC5B6] mt-0.5">
                {lang === 'ar' ? 'صنف بالمنيو' : 'Menu Items'}
              </p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl font-black text-[#E0BF72] tabular-nums">
                {branchCount}
              </p>
              <p className="text-[11px] sm:text-xs text-[#CFC5B6] mt-0.5">
                {lang === 'ar' ? 'فروع' : 'Branches'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Hint */}
      <a
        href="#quick-mix"
        aria-label="Scroll to Quick Mix"
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A24D]/45 bg-black/30 backdrop-blur-md text-[#E0BF72] hover:bg-[#C9A24D] hover:text-[#1E1B18] transition-colors animate-bounce"
      >
        <ArrowDown size={18} />
      </a>
    </section>
  );
};
