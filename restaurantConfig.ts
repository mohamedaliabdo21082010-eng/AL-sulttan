import type { Branch, ContactConfig } from '../types';

export const BRAND = {
  nameAr: 'السلطان',
  nameEn: 'ALSULTAN',
  fullTitleAr: 'مطعم السلطان',
  fullTitleEn: 'ALSULTAN Restaurant',
  taglineAr: 'أصالة المطبخ المصري بلمسة ملكية عصرية',
  taglineEn: 'Authentic Egyptian Cuisine with a Modern Royal Touch',
  primaryAddressBannerAr: 'مطعم السلطان | مدينة بدر، الحي الأول، بجوار الخزان',
  primaryAddressBannerEn: 'ALSULTAN Restaurant | Badr City, District 1, Next to the Water Tank',
};

export const INITIAL_CONTACTS: ContactConfig = {
  primaryWhatsApp: '01121933256',
  primaryWhatsAppIntl: '201121933256',
  phones: [
    '01121933256',
    '01029493291',
    '01099275454',
    '01155166899',
    '28684222',
  ],
  defaultGreetingAr: 'السلام عليكم، عايز أستفسر عن المنيو والطلب من مطعم السلطان.',
  defaultGreetingEn: 'Hello, I would like to inquire about the menu and place an order from ALSULTAN Restaurant.',
  deliveryFeeNoteAr: 'رسوم التوصيل يتم تأكيدها من الفرع.',
  deliveryFeeNoteEn: 'Delivery fee will be confirmed by the branch.',
  taxNoteAr: 'الأسعار كما هي بالمنيو ولا تشمل رسوم التوصيل.',
  taxNoteEn: 'Prices match the menu and exclude unconfirmed delivery fees.',
};

/**
 * NOTE: Map URLs are editable search links (no invented GPS coordinates).
 * Replace with verified Google Business Profile links when available.
 */
export const INITIAL_BRANCHES: Branch[] = [
  {
    id: 'badr',
    nameAr: 'مدينة بدر',
    nameEn: 'Badr City',
    addressAr: 'الحي الأول، بجوار الخزان.',
    addressEn: 'District 1, next to the Water Tank.',
    mapSearchUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('مطعم السلطان مدينة بدر الحي الأول بجوار الخزان'),
    isPrimary: true,
  },
  {
    id: 'shorouk',
    nameAr: 'الشروق',
    nameEn: 'El Shorouk',
    addressAr: '55 ش الزهور، مساكن الشروق، النادي الأهلي / موقف الأوتوبيس.',
    addressEn: '55 El Zohour St, El Shorouk Housing, Al Ahly Club / Bus Station.',
    mapSearchUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('55 ش الزهور مساكن الشروق النادي الأهلي'),
  },
  {
    id: 'nasr-city',
    nameAr: 'مدينة نصر',
    nameEn: 'Nasr City',
    addressAr: '45 ش الورشة، آخر مصطفى النحاس.',
    addressEn: '45 El Warsha St, End of Mostafa El Nahas.',
    mapSearchUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('45 ش الورشة آخر مصطفى النحاس مدينة نصر'),
  },
];
