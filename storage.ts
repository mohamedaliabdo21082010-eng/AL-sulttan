export const STORAGE_KEYS = {
  cart: 'alsultan_cart_v1',
  favorites: 'alsultan_favorites_v1',
  likeCounts: 'alsultan_like_counts_v1',
  customerProfile: 'alsultan_customer_profile_v1',
  language: 'alsultan_language_v1',
  theme: 'alsultan_theme_v1',
  dataStore: 'alsultan_data_store_v1',
  promoState: 'alsultan_dev_promo_state_v1',
  promoSessionShown: 'alsultan_dev_promo_session_shown_v1',
  selectedBranch: 'alsultan_selected_branch_v1',
} as const;

export function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function removeLocalStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export function readSessionFlag(key: string): boolean {
  try {
    return window.sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function writeSessionFlag(key: string, value: boolean): void {
  try {
    if (value) {
      window.sessionStorage.setItem(key, '1');
    } else {
      window.sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore
  }
}
