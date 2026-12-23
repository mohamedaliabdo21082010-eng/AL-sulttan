export type Language = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';
export type FulfillmentMethod = 'delivery' | 'pickup';

export type CategoryId =
  | 'koshary'
  | 'shawarma'
  | 'grill-meals'
  | 'grill-plain'
  | 'sandwiches'
  | 'liver'
  | 'hawawshi'
  | 'pizza'
  | 'crepe'
  | 'tajine'
  | 'feteer'
  | 'feteer-sweet'
  | 'fridge';

export interface PriceOption {
  id: string;
  labelAr: string;
  labelEn: string;
  price: number;
  unconfirmed?: boolean;
}

export interface AddonItem {
  id: string;
  nameAr: string;
  nameEn: string;
  price: number;
  unconfirmedName?: boolean;
}

export type DietaryTag = 'meal' | 'vegetarian' | 'cheese' | 'sweet' | 'drink' | 'spicy';

export interface MenuItem {
  id: string;
  categoryId: CategoryId;
  nameAr: string;
  nameEn?: string;
  descriptionAr: string;
  descriptionEn: string;
  image: string;
  options: PriceOption[];
  tags: DietaryTag[];
  addonGroupId?: 'koshary' | 'shawarma' | 'crepe';
  quickMixBadge?: 'sultan_pick' | 'complete_meal';
  available: boolean;
  hidden?: boolean;
  /** Optional real verified sales count set via Admin Dashboard. Never fabricated. */
  salesCount?: number;
}

export interface MenuCategory {
  id: CategoryId;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  image: string;
  accentLabelAr: string;
  accentLabelEn: string;
}

export interface Branch {
  id: string;
  nameAr: string;
  nameEn: string;
  addressAr: string;
  addressEn: string;
  mapSearchUrl: string;
  isPrimary?: boolean;
}

export interface ContactConfig {
  primaryWhatsApp: string; // e.g. 01121933256
  primaryWhatsAppIntl: string; // e.g. 201121933256
  phones: string[];
  defaultGreetingAr: string;
  defaultGreetingEn: string;
  deliveryFeeNoteAr: string;
  deliveryFeeNoteEn: string;
  taxNoteAr: string;
  taxNoteEn: string;
}

export interface DeveloperPromoConfig {
  enabled: boolean;
  brandName: string;
  headlineAr: string;
  headlineEn: string;
  descriptionAr: string;
  descriptionEn: string;
  ctaAr: string;
  ctaEn: string;
  profileUrl: string;
  imagePath: string;
  cooldownDays: number;
  initialDelayMs: number;
}

export interface DeveloperPromoState {
  lastShownAt?: number;
  lastDismissedAt?: number;
  lastClickedAt?: number;
  clickCount: number;
}

export interface CartItem {
  cartKey: string;
  menuItemId: string;
  optionId: string;
  addonIds: string[];
  quantity: number;
  note: string;
  addedAt: number;
}

export interface CustomerProfile {
  name: string;
  phone: string;
  altPhone: string;
  address: string;
  area: string;
  landmark: string;
  generalNotes: string;
  fulfillmentMethod: FulfillmentMethod;
  branchId: string;
  updatedAt?: number;
}

export interface RestaurantDataStore {
  categories: MenuCategory[];
  items: MenuItem[];
  addonGroups: Record<'koshary' | 'shawarma' | 'crepe', AddonItem[]>;
  branches: Branch[];
  contacts: ContactConfig;
  developerPromo: DeveloperPromoConfig;
}
