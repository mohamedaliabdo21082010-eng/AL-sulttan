import React from 'react';
import { Code2, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { Branch, ContactConfig, Language } from '../types';
import { BRAND } from '../config/restaurantConfig';
import { t } from '../i18n/translations';
import { buildDirectWhatsAppUrl } from '../utils/whatsapp';
import { SultanLogo } from './SultanLogo';

interface FooterProps {
  lang: Language;
  branches: Branch[];
  contacts: ContactConfig;
  developerBrandName: string;
  onOpenPromo: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  branches,
  contacts,
  developerBrandName,
  onOpenPromo,
  onOpenAdmin,
}) => {
  const strings = t(lang);
  const waUrl = buildDirectWhatsAppUrl(
    contacts,
    lang === 'ar' ? contacts.defaultGreetingAr : contacts.defaultGreetingEn,
  );

  return (
    <footer className="bg-[#1E1B18] text-[#FAF7F2] border-t border-[#C9A24D]/35 pt-14 pb-28 lg:pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <SultanLogo lang={lang} variant="light" />
            <p className="mt-4 text-sm leading-relaxed text-[#CFC5B6] max-w-md">
              {strings.footer.desc}
            </p>
            <div className="mt-4 inline-flex items-start gap-2 rounded-2xl border border-[#C9A24D]/35 bg-[#5c0e16]/60 px-4 py-2.5 text-xs font-bold text-[#E0BF72]">
              <MapPin size={15} className="shrink-0 mt-0.5" />
              <span>
                {lang === 'ar' ? BRAND.primaryAddressBannerAr : BRAND.primaryAddressBannerEn}
              </span>
            </div>
          </div>

          {/* Branches */}
          <div>
            <h3 className="font-display text-sm font-extrabold text-[#E0BF72] mb-4">
              {strings.nav.branches}
            </h3>
            <ul className="space-y-3 text-xs text-[#CFC5B6]">
              {branches.map((branch) => (
                <li key={branch.id}>
                  <p className="font-bold text-[#FAF7F2]">
                    {lang === 'ar' ? branch.nameAr : branch.nameEn}
                  </p>
                  <p className="mt-0.5 leading-relaxed">
                    {lang === 'ar' ? branch.addressAr : branch.addressEn}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="font-display text-sm font-extrabold text-[#E0BF72] mb-4">
              {strings.nav.contact}
            </h3>
            <ul className="space-y-2 text-xs text-[#CFC5B6] mb-4" dir="ltr">
              {contacts.phones.map((phone) => (
                <li key={phone} className="text-start">
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-2 hover:text-[#E0BF72] tabular-nums transition-colors"
                  >
                    <Phone size={12} className="text-[#C9A24D]" />
                    <span>{phone}</span>
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1F8A4C] hover:bg-[#19723e] px-4 py-2.5 text-xs font-extrabold text-white transition-colors"
            >
              <MessageCircle size={15} />
              <span>{strings.topWhatsappBtn}</span>
            </a>
          </div>
        </div>

        {/* Bottom Legal & Developer Credit */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#A19484]">
          <div className="text-center sm:text-start space-y-1">
            <p>
              © {new Date().getFullYear()} {strings.footer.rights}
            </p>
            <p className="opacity-80">{strings.footer.photoNotice}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-[#E0BF72] underline underline-offset-4 cursor-pointer"
            >
              {strings.nav.admin}
            </button>
            <button
              type="button"
              onClick={onOpenPromo}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A24D]/40 bg-[#C9A24D]/10 hover:bg-[#C9A24D]/20 px-3.5 py-1.5 font-bold text-[#E0BF72] transition-colors cursor-pointer"
            >
              <Code2 size={13} />
              <span>
                {strings.footer.devCredit} {developerBrandName}
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
