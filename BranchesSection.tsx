import React from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
} from 'lucide-react';
import type { Branch, ContactConfig, Language } from '../types';
import { t } from '../i18n/translations';
import { buildDirectWhatsAppUrl } from '../utils/whatsapp';

interface BranchesSectionProps {
  lang: Language;
  branches: Branch[];
  selectedBranchId: string;
  contacts: ContactConfig;
  onSelectBranch: (branchId: string) => void;
  onNotify: (msg: string) => void;
}

export const BranchesSection: React.FC<BranchesSectionProps> = ({
  lang,
  branches,
  selectedBranchId,
  contacts,
  onSelectBranch,
  onNotify,
}) => {
  const strings = t(lang);
  const waUrl = buildDirectWhatsAppUrl(
    contacts,
    lang === 'ar' ? contacts.defaultGreetingAr : contacts.defaultGreetingEn,
  );

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(
      () => onNotify(`${label}: ${text}`),
      () => onNotify(text),
    );
  };

  const handleShare = () => {
    const shareData = {
      title: lang === 'ar' ? 'مطعم السلطان | ALSULTAN' : 'ALSULTAN Restaurant',
      text: lang === 'ar' ? 'تصفح منيو مطعم السلطان واطلب مباشرة عبر واتساب!' : 'Browse ALSULTAN menu & order via WhatsApp!',
      url: window.location.href,
    };
    if (navigator.share) {
      navigator.share(shareData).catch(() => {});
    } else {
      handleCopy(window.location.href, strings.toast.shareReady);
    }
  };

  return (
    <section
      id="branches"
      className="py-16 sm:py-24 bg-[var(--bg-surface-alt)] border-t border-[var(--border-subtle)]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#A67F2D] dark:text-[#C9A24D] mb-2">
              {strings.branches.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[var(--text-primary)]">
              {strings.branches.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--border-gold)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[#C9A24D] transition-colors cursor-pointer"
          >
            <Share2 size={15} className="text-[#A67F2D] dark:text-[#C9A24D]" />
            <span>{lang === 'ar' ? 'مشاركة المنيو والعروض' : 'Share Menu & Offers'}</span>
          </button>
        </div>

        {/* 3 Branches Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {branches.map((branch) => {
            const isSelected = branch.id === selectedBranchId;
            return (
              <div
                key={branch.id}
                className={`flex flex-col rounded-3xl border p-6 transition-all bg-[var(--bg-surface)] shadow-[var(--shadow-card)] ${
                  isSelected
                    ? 'border-[#C9A24D] ring-2 ring-[#C9A24D]/35'
                    : 'border-[var(--border-subtle)] hover:border-[#C9A24D]/55'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7A141E] text-[#E0BF72]">
                    <MapPin size={22} />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {branch.isPrimary && (
                      <span className="rounded-full bg-[#C9A24D]/20 border border-[#C9A24D]/45 px-2.5 py-1 text-[10px] font-extrabold text-[#8B681F] dark:text-[#E0BF72]">
                        {strings.branches.primaryBadge}
                      </span>
                    )}
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#7A141E] px-2.5 py-1 text-[10px] font-bold text-[#FAF7F2]">
                        <Check size={11} />
                        {strings.branches.selected}
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="font-display text-xl font-black text-[var(--text-primary)] mb-2">
                  {lang === 'ar' ? branch.nameAr : branch.nameEn}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)] flex-1 mb-6">
                  {lang === 'ar' ? branch.addressAr : branch.addressEn}
                </p>

                <div className="flex flex-col gap-2.5 pt-4 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => onSelectBranch(branch.id)}
                    className={`w-full rounded-xl py-2.5 text-xs font-extrabold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#7A141E]/12 text-[#7A141E] dark:text-[#E0BF72]'
                        : 'bg-[#7A141E] hover:bg-[#8B151B] text-[#FAF7F2]'
                    }`}
                  >
                    {isSelected ? strings.branches.selected : strings.branches.selectBranch}
                  </button>
                  <a
                    href={branch.mapSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#C9A24D] py-2.5 text-xs font-bold text-[var(--text-primary)] transition-colors"
                  >
                    <ExternalLink size={14} className="text-[#A67F2D] dark:text-[#C9A24D]" />
                    <span>{strings.branches.openMap}</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact Numbers Panel */}
        <div className="rounded-3xl bg-royal-pattern border border-[#C9A24D]/40 p-6 sm:p-8 text-[#FAF7F2] shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-md">
              <h3 className="font-display text-2xl font-black text-[#FAF7F2]">
                {strings.branches.phonesTitle}
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#E7DED1]">
                {strings.branches.phonesNote}
              </p>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#C9A24D] hover:bg-[#e0bf72] px-5 py-3 text-sm font-extrabold text-[#1E1B18] shadow-lg transition-colors"
              >
                <MessageCircle size={18} />
                <span>{strings.topWhatsappBtn}</span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 flex-1">
              {contacts.phones.map((phone, idx) => {
                const isPrimaryWA = phone.replace(/\D/g, '') === contacts.primaryWhatsApp.replace(/\D/g, '');
                return (
                  <div
                    key={phone}
                    className={`rounded-2xl border p-4 backdrop-blur-md transition-colors ${
                      isPrimaryWA
                        ? 'bg-[#C9A24D]/18 border-[#C9A24D]/70'
                        : 'bg-white/8 border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold text-[#E0BF72]">
                        {isPrimaryWA
                          ? strings.branches.whatsappOrder
                          : `${lang === 'ar' ? 'رقم تواصل' : 'Phone'} #${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(phone, strings.toast.copiedPhone)}
                        aria-label={`Copy ${phone}`}
                        className="text-white/70 hover:text-[#E0BF72] cursor-pointer"
                      >
                        <Copy size={13} />
                      </button>
                    </div>
                    <p
                      dir="ltr"
                      className="font-display text-lg font-black tabular-nums tracking-wide text-[#FAF7F2] mb-3 text-start"
                    >
                      {phone}
                    </p>
                    <div className="flex gap-2">
                      <a
                        href={`tel:${phone}`}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-white/12 hover:bg-white/22 py-2 text-[11px] font-bold"
                      >
                        <Phone size={12} />
                        <span>{strings.branches.callNow}</span>
                      </a>
                      {isPrimaryWA && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#1F8A4C] hover:bg-[#19723e] py-2 text-[11px] font-bold"
                        >
                          <MessageCircle size={12} />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-5 text-[10px] text-[#CFC5B6]/80 text-center lg:text-start">
            {strings.branches.copyMapHint}
          </p>
        </div>
      </div>
    </section>
  );
};
