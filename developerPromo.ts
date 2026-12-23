import type { DeveloperPromoConfig } from '../types';

/**
 * Developer Advertisement Configuration — mohamed ali dev
 *
 * Replace `profileUrl` with your real portfolio/profile URL (e.g. "https://...").
 * Place your real personal portrait photo at: public/images/mohamed-ali.jpg
 * (If the file is missing, an editorial placeholder frame is rendered instead of another person's photo.)
 */
export const INITIAL_DEVELOPER_PROMO: DeveloperPromoConfig = {
  enabled: true,
  brandName: 'mohamed ali dev',
  headlineAr: 'محتاج موقع إلكتروني لمشروعك؟',
  headlineEn: 'Need a website for your business?',
  descriptionAr:
    'بنصمم ونطور مواقع إلكترونية احترافية تناسب نشاطك وتساعدك تعرض خدماتك وتوصل لعملائك.',
  descriptionEn:
    'We design and develop professional websites tailored to your business to showcase your services and reach more customers.',
  ctaAr: 'شوف أعمالي وتواصل معايا',
  ctaEn: 'View My Work & Contact Me',
  profileUrl: 'YOUR_DEVELOPER_PROFILE_URL',
  imagePath: '/images/mohamed-ali.jpg',
  cooldownDays: 7,
  initialDelayMs: 2600,
};

export const isValidExternalUrl = (url: string): boolean => {
  if (!url || url === 'YOUR_DEVELOPER_PROFILE_URL') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};
