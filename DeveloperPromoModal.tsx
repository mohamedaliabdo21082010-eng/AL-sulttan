import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Code2, User, X } from 'lucide-react';
import type { DeveloperPromoConfig, Language } from '../types';
import { isValidExternalUrl } from '../config/developerPromo';
import { t } from '../i18n/translations';

interface DeveloperPromoModalProps {
  open: boolean;
  lang: Language;
  config: DeveloperPromoConfig;
  onDismiss: () => void;
  onTrackClick: () => void;
  onPlaceholderNotice: (msg: string) => void;
}

/**
 * Luxury Developer Advertisement Modal — mohamed ali dev
 * - Real photo path: /images/mohamed-ali.jpg (never substitutes another person's face or AI avatar!)
 * - Close button strictly at top-right corner (`right-4 top-4`)
 * - Entire card clickable (except close button)
 * - Soft Fade + Scale animation, respectful overlay
 */
export const DeveloperPromoModal: React.FC<DeveloperPromoModalProps> = ({
  open,
  lang,
  config,
  onDismiss,
  onTrackClick,
  onPlaceholderNotice,
}) => {
  const strings = t(lang);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [config.imagePath]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onDismiss]);

  const hasValidUrl = isValidExternalUrl(config.profileUrl);

  const handleCardAction = (e: React.MouseEvent) => {
    onTrackClick();
    if (!hasValidUrl) {
      e.preventDefault();
      onPlaceholderNotice(strings.promo.placeholderToast);
      onDismiss();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dev-promo-title"
          data-testid="developer-promo-modal"
        >
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onDismiss}
            className="absolute inset-0 bg-black/68 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#C9A24D]/55 bg-[#1E1B18] text-[#FAF7F2] shadow-2xl shadow-black/70"
          >
            {/* Subtle Burgundy Top Glow */}
            <div
              className="pointer-events-none absolute -top-24 inset-x-0 h-52 bg-radial from-[#7A141E]/80 to-transparent blur-2xl"
              aria-hidden="true"
            />

            {/* Close Button — ALWAYS positioned strictly at top-right */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDismiss();
              }}
              aria-label={strings.promo.closeLabel}
              data-testid="developer-promo-close"
              className="absolute top-3.5 right-3.5 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A24D]/45 bg-[#1E1B18]/85 text-[#FAF7F2] hover:bg-[#7A141E] hover:border-[#E0BF72] transition-all cursor-pointer shadow-lg"
            >
              <X size={20} strokeWidth={2.4} />
            </button>

            {/* Entire Promo Body Clickable */}
            <a
              href={hasValidUrl ? config.profileUrl : '#developer-profile'}
              target={hasValidUrl ? '_blank' : undefined}
              rel={hasValidUrl ? 'noopener noreferrer' : undefined}
              onClick={handleCardAction}
              data-profile-url={config.profileUrl}
              data-testid="developer-promo-link"
              className="relative z-10 block p-7 sm:p-8 text-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C9A24D] cursor-pointer"
            >
              {/* Small Subtle Developer Label */}
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A24D]/40 bg-[#C9A24D]/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E0BF72] mb-5">
                <Code2 size={12} />
                <span>{config.brandName}</span>
              </div>

              {/* Developer Personal Portrait Slot (NO fake/AI person fallback!) */}
              <div className="mx-auto mb-5 relative h-28 w-28 rounded-full p-1 bg-gradient-to-br from-[#E0BF72] via-[#C9A24D] to-[#7A141E] shadow-xl">
                <div className="h-full w-full overflow-hidden rounded-full bg-[#2a231e] flex items-center justify-center">
                  {!imageError ? (
                    <img
                      src={config.imagePath}
                      alt={config.brandName}
                      onError={() => setImageError(true)}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center px-2">
                      <User size={30} className="text-[#E0BF72]/85 mb-1" />
                      <span className="text-[9px] font-bold leading-tight text-[#E0BF72]">
                        MA
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {imageError && (
                <p className="text-[10px] text-[#CFC5B6]/75 mb-3">
                  {strings.promo.photoPlaceholderTitle} —{' '}
                  <code className="text-[#E0BF72]">{strings.promo.photoPlaceholderSub}</code>
                </p>
              )}

              {/* Brand */}
              <p className="font-display text-sm font-extrabold tracking-widest uppercase text-[#E0BF72] mb-2">
                {config.brandName}
              </p>

              {/* Marketing Headline */}
              <h2
                id="dev-promo-title"
                className="font-display text-2xl sm:text-[26px] font-black leading-snug text-[#FAF7F2]"
              >
                {lang === 'ar' ? config.headlineAr : config.headlineEn}
              </h2>

              {/* Short Description */}
              <p className="mt-3 text-sm leading-relaxed text-[#D8CEC0] max-w-sm mx-auto">
                {lang === 'ar' ? config.descriptionAr : config.descriptionEn}
              </p>

              {/* Prominent CTA */}
              <span className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#C9A24D] to-[#E0BF72] px-6 py-3.5 text-sm font-black text-[#1E1B18] shadow-lg shadow-[#C9A24D]/20 group-hover:brightness-105 group-active:scale-[0.99] transition-all">
                <span>{lang === 'ar' ? config.ctaAr : config.ctaEn}</span>
                <ArrowUpRight size={18} />
              </span>
            </a>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
