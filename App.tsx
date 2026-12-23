import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type {
  CartItem,
  CategoryId,
  CustomerProfile,
  DeveloperPromoState,
  Language,
  MenuItem,
  RestaurantDataStore,
  ThemeMode,
} from './types';
import { INITIAL_BRANCHES, INITIAL_CONTACTS } from './config/restaurantConfig';
import { INITIAL_DEVELOPER_PROMO } from './config/developerPromo';
import {
  INITIAL_ADDON_GROUPS,
  INITIAL_CATEGORIES,
  INITIAL_MENU_ITEMS,
} from './data/menuData';
import {
  STORAGE_KEYS,
  readLocalStorage,
  readSessionFlag,
  removeLocalStorage,
  writeLocalStorage,
  writeSessionFlag,
} from './utils/storage';
import { buildCartKey } from './utils/whatsapp';
import { t } from './i18n/translations';
import { Header, MobileBottomNav } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { QuickMixSection } from './components/QuickMixSection';
import { InteractiveMenu, type MenuFilterKey } from './components/InteractiveMenu';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { BranchesSection } from './components/BranchesSection';
import { DeveloperPromoModal } from './components/DeveloperPromoModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { Footer } from './components/Footer';

const DEFAULT_DATA_STORE: RestaurantDataStore = {
  categories: INITIAL_CATEGORIES,
  items: INITIAL_MENU_ITEMS,
  addonGroups: INITIAL_ADDON_GROUPS,
  branches: INITIAL_BRANCHES,
  contacts: INITIAL_CONTACTS,
  developerPromo: INITIAL_DEVELOPER_PROMO,
};

const EMPTY_CUSTOMER_PROFILE: CustomerProfile = {
  name: '',
  phone: '',
  altPhone: '',
  address: '',
  area: '',
  landmark: '',
  generalNotes: '',
  fulfillmentMethod: 'delivery',
  branchId: INITIAL_BRANCHES[0].id,
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function App() {
  // Language & Theme (persisted in LocalStorage)
  const [lang, setLang] = useState<Language>(() =>
    readLocalStorage<Language>(STORAGE_KEYS.language, 'ar'),
  );
  const [theme, setTheme] = useState<ThemeMode>(() =>
    readLocalStorage<ThemeMode>(STORAGE_KEYS.theme, 'light'),
  );

  // Editable Restaurant Data Store (persisted in LocalStorage, ready for Supabase/Firebase)
  const [dataStore, setDataStore] = useState<RestaurantDataStore>(() =>
    readLocalStorage<RestaurantDataStore>(STORAGE_KEYS.dataStore, DEFAULT_DATA_STORE),
  );

  // Cart, Favorites, Like Counts, Customer Profile
  const [cart, setCart] = useState<CartItem[]>(() =>
    readLocalStorage<CartItem[]>(STORAGE_KEYS.cart, []),
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readLocalStorage<string[]>(STORAGE_KEYS.favorites, []),
  );
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>(() =>
    readLocalStorage<Record<string, number>>(STORAGE_KEYS.likeCounts, {}),
  );
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>(() =>
    readLocalStorage<CustomerProfile>(STORAGE_KEYS.customerProfile, EMPTY_CUSTOMER_PROFILE),
  );

  // UI Navigation / Modal State
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [activeFilter, setActiveFilter] = useState<MenuFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);
  const [editingCartItem, setEditingCartItem] = useState<CartItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const strings = t(lang);

  // Apply RTL/LTR and Theme class to documentElement
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    writeLocalStorage(STORAGE_KEYS.language, lang);
  }, [lang]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('dark', theme === 'dark');
    writeLocalStorage(STORAGE_KEYS.theme, theme);
  }, [theme]);

  // Persist Data Store, Cart, Favorites, Customer Profile
  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.dataStore, dataStore);
  }, [dataStore]);

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.likeCounts, likeCounts);
  }, [likeCounts]);

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.customerProfile, customerProfile);
  }, [customerProfile]);

  // Toast helper
  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  // Frequency-capped Developer Promo (mohamed ali dev)
  // Never overlays Cart, Checkout, Product Details, or Admin Modals!
  const anyPrimaryModalOpen = Boolean(detailItem || cartOpen || checkoutOpen || adminOpen);

  useEffect(() => {
    const promo = dataStore.developerPromo;
    if (!promo.enabled) return;

    // Prevent repeating inside the same browser session
    if (readSessionFlag(STORAGE_KEYS.promoSessionShown)) return;

    const state = readLocalStorage<DeveloperPromoState>(STORAGE_KEYS.promoState, {
      clickCount: 0,
    });
    const cooldownMs = Math.max(1, promo.cooldownDays) * DAY_MS;
    const lastInteraction = Math.max(
      state.lastDismissedAt ?? 0,
      state.lastClickedAt ?? 0,
      state.lastShownAt ?? 0,
    );

    if (lastInteraction > 0 && Date.now() - lastInteraction < cooldownMs) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (anyPrimaryModalOpen) return;
      setPromoOpen(true);
      writeSessionFlag(STORAGE_KEYS.promoSessionShown, true);
      writeLocalStorage<DeveloperPromoState>(STORAGE_KEYS.promoState, {
        ...state,
        lastShownAt: Date.now(),
      });
    }, promo.initialDelayMs);

    return () => window.clearTimeout(timer);
    // Intentionally evaluated when enabled/cooldown or modal guard changes
  }, [dataStore.developerPromo.enabled, dataStore.developerPromo.cooldownDays, dataStore.developerPromo.initialDelayMs, anyPrimaryModalOpen]);

  // Immediately close promo if user opens cart or checkout
  useEffect(() => {
    if (anyPrimaryModalOpen && promoOpen) {
      setPromoOpen(false);
    }
  }, [anyPrimaryModalOpen, promoOpen]);

  const handleDismissPromo = () => {
    setPromoOpen(false);
    const state = readLocalStorage<DeveloperPromoState>(STORAGE_KEYS.promoState, {
      clickCount: 0,
    });
    writeSessionFlag(STORAGE_KEYS.promoSessionShown, true);
    writeLocalStorage<DeveloperPromoState>(STORAGE_KEYS.promoState, {
      ...state,
      lastDismissedAt: Date.now(),
    });
  };

  const handleTrackPromoClick = () => {
    const state = readLocalStorage<DeveloperPromoState>(STORAGE_KEYS.promoState, {
      clickCount: 0,
    });
    writeSessionFlag(STORAGE_KEYS.promoSessionShown, true);
    writeLocalStorage<DeveloperPromoState>(STORAGE_KEYS.promoState, {
      ...state,
      lastClickedAt: Date.now(),
      clickCount: (state.clickCount ?? 0) + 1,
    });
  };

  const handleResetPromoCooldown = () => {
    removeLocalStorage(STORAGE_KEYS.promoState);
    writeSessionFlag(STORAGE_KEYS.promoSessionShown, false);
    setPromoOpen(true);
    writeSessionFlag(STORAGE_KEYS.promoSessionShown, true);
    writeLocalStorage<DeveloperPromoState>(STORAGE_KEYS.promoState, {
      lastShownAt: Date.now(),
      clickCount: 0,
    });
  };

  // Favorites / Like Burst toggle (per-item independent LocalStorage state)
  const handleToggleLike = (itemId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(itemId);
      setLikeCounts((counts) => {
        const current = counts[itemId] ?? (exists ? 1 : 0);
        return { ...counts, [itemId]: exists ? Math.max(0, current - 1) : current + 1 };
      });
      return exists ? prev.filter((id) => id !== itemId) : [...prev, itemId];
    });
  };

  // Add / Edit Cart Item (preserves separate configurations without overwriting!)
  const handleConfirmProductModal = (payload: {
    menuItemId: string;
    optionId: string;
    addonIds: string[];
    quantity: number;
    note: string;
    editingCartKey?: string;
  }) => {
    const nextKey = buildCartKey(
      payload.menuItemId,
      payload.optionId,
      payload.addonIds,
      payload.note,
    );

    setCart((prev) => {
      if (payload.editingCartKey) {
        const withoutOld = prev.filter((ci) => ci.cartKey !== payload.editingCartKey);
        const existingTarget = withoutOld.find((ci) => ci.cartKey === nextKey);
        if (existingTarget) {
          return withoutOld.map((ci) =>
            ci.cartKey === nextKey ? { ...ci, quantity: ci.quantity + payload.quantity } : ci,
          );
        }
        return [
          ...withoutOld,
          {
            cartKey: nextKey,
            menuItemId: payload.menuItemId,
            optionId: payload.optionId,
            addonIds: [...payload.addonIds].sort(),
            quantity: payload.quantity,
            note: payload.note.trim(),
            addedAt: Date.now(),
          },
        ];
      }

      const existing = prev.find((ci) => ci.cartKey === nextKey);
      if (existing) {
        return prev.map((ci) =>
          ci.cartKey === nextKey ? { ...ci, quantity: ci.quantity + payload.quantity } : ci,
        );
      }

      return [
        ...prev,
        {
          cartKey: nextKey,
          menuItemId: payload.menuItemId,
          optionId: payload.optionId,
          addonIds: [...payload.addonIds].sort(),
          quantity: payload.quantity,
          note: payload.note.trim(),
          addedAt: Date.now(),
        },
      ];
    });

    showToast(payload.editingCartKey ? strings.toast.updatedCart : strings.toast.addedToCart);
    setDetailItem(null);
    setEditingCartItem(null);
  };

  const handleQuickAdd = (item: MenuItem) => {
    if (!item.available) return;
    handleConfirmProductModal({
      menuItemId: item.id,
      optionId: item.options[0].id,
      addonIds: [],
      quantity: 1,
      note: '',
    });
  };

  const handleUpdateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((ci) =>
          ci.cartKey === cartKey ? { ...ci, quantity: ci.quantity + delta } : ci,
        )
        .filter((ci) => ci.quantity > 0),
    );
  };

  const handleRemoveCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((ci) => ci.cartKey !== cartKey));
    showToast(strings.toast.removedFromCart);
  };

  const handleEditCartItem = (cartItem: CartItem) => {
    const found = dataStore.items.find((i) => i.id === cartItem.menuItemId);
    if (!found) return;
    setCartOpen(false);
    setEditingCartItem(cartItem);
    setDetailItem(found);
  };

  const handleBranchChange = (branchId: string) => {
    setCustomerProfile((prev) => ({ ...prev, branchId, updatedAt: Date.now() }));
  };

  const handleClearCustomerProfile = () => {
    removeLocalStorage(STORAGE_KEYS.customerProfile);
    setCustomerProfile({
      ...EMPTY_CUSTOMER_PROFILE,
      branchId: dataStore.branches[0]?.id ?? INITIAL_BRANCHES[0].id,
    });
    showToast(strings.toast.clearedCustomer);
  };

  const cartCount = cart.reduce((sum, ci) => sum + ci.quantity, 0);
  const visibleItemCount = dataStore.items.filter((i) => !i.hidden).length;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      <Header
        lang={lang}
        theme={theme}
        branches={dataStore.branches}
        selectedBranchId={customerProfile.branchId}
        contacts={dataStore.contacts}
        cartCount={cartCount}
        favoritesCount={favorites.length}
        onBranchChange={handleBranchChange}
        onToggleLanguage={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onOpenCart={() => setCartOpen(true)}
        onFocusSearch={() => {
          const el = document.getElementById('menu-grid-anchor');
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.setTimeout(() => searchInputRef.current?.focus(), 420);
        }}
        onFilterFavorites={() => {
          setActiveCategory('all');
          setActiveFilter('favorites');
          document.getElementById('menu-grid-anchor')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          contacts={dataStore.contacts}
          categoryCount={dataStore.categories.length}
          itemCount={visibleItemCount}
          branchCount={dataStore.branches.length}
          onOrderNow={() => {
            if (cart.length > 0) {
              setCartOpen(true);
            } else {
              document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          onExploreOffers={() => {
            document.getElementById('quick-mix')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <QuickMixSection
          lang={lang}
          items={dataStore.items}
          favorites={favorites}
          likeCounts={likeCounts}
          onToggleLike={handleToggleLike}
          onOpenDetails={(item) => {
            setEditingCartItem(null);
            setDetailItem(item);
          }}
          onQuickAdd={handleQuickAdd}
        />

        <InteractiveMenu
          lang={lang}
          categories={dataStore.categories}
          items={dataStore.items}
          activeCategory={activeCategory}
          activeFilter={activeFilter}
          searchQuery={searchQuery}
          favorites={favorites}
          likeCounts={likeCounts}
          searchInputRef={searchInputRef}
          onCategoryChange={setActiveCategory}
          onFilterChange={setActiveFilter}
          onSearchChange={setSearchQuery}
          onToggleLike={handleToggleLike}
          onOpenDetails={(item) => {
            setEditingCartItem(null);
            setDetailItem(item);
          }}
          onQuickAdd={handleQuickAdd}
        />

        <BranchesSection
          lang={lang}
          branches={dataStore.branches}
          selectedBranchId={customerProfile.branchId}
          contacts={dataStore.contacts}
          onSelectBranch={(branchId) => {
            handleBranchChange(branchId);
            const br = dataStore.branches.find((b) => b.id === branchId);
            if (br) {
              showToast(`${lang === 'ar' ? br.nameAr : br.nameEn} ✓`);
            }
          }}
          onNotify={showToast}
        />
      </main>

      <Footer
        lang={lang}
        branches={dataStore.branches}
        contacts={dataStore.contacts}
        developerBrandName={dataStore.developerPromo.brandName}
        onOpenPromo={() => setPromoOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <MobileBottomNav
        lang={lang}
        cartCount={cartCount}
        contacts={dataStore.contacts}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* Modals & Drawers */}
      <ProductDetailModal
        item={detailItem}
        lang={lang}
        addonGroups={dataStore.addonGroups}
        liked={detailItem ? favorites.includes(detailItem.id) : false}
        likeCount={
          detailItem
            ? likeCounts[detailItem.id] ?? (favorites.includes(detailItem.id) ? 1 : 0)
            : 0
        }
        editingCartItem={editingCartItem}
        onClose={() => {
          setDetailItem(null);
          setEditingCartItem(null);
        }}
        onToggleLike={handleToggleLike}
        onConfirm={handleConfirmProductModal}
      />

      <CartDrawer
        open={cartOpen}
        lang={lang}
        cart={cart}
        items={dataStore.items}
        addonGroups={dataStore.addonGroups}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemove={handleRemoveCartItem}
        onEditItem={handleEditCartItem}
        onClearCart={() => setCart([])}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        lang={lang}
        cart={cart}
        items={dataStore.items}
        addonGroups={dataStore.addonGroups}
        branches={dataStore.branches}
        contacts={dataStore.contacts}
        customerProfile={customerProfile}
        onClose={() => setCheckoutOpen(false)}
        onSaveCustomerProfile={setCustomerProfile}
        onClearCustomerProfile={handleClearCustomerProfile}
        onClearCartAfterSend={() => setCart([])}
      />

      <AdminDashboardModal
        open={adminOpen}
        lang={lang}
        dataStore={dataStore}
        onClose={() => setAdminOpen(false)}
        onUpdateStore={setDataStore}
        onResetDefaults={() => setDataStore(DEFAULT_DATA_STORE)}
        onResetPromoCooldown={handleResetPromoCooldown}
        onNotify={showToast}
      />

      <DeveloperPromoModal
        open={promoOpen}
        lang={lang}
        config={dataStore.developerPromo}
        onDismiss={handleDismissPromo}
        onTrackClick={handleTrackPromoClick}
        onPlaceholderNotice={showToast}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-[70] max-w-[92vw] rounded-2xl border border-[#C9A24D]/60 bg-[#1E1B18]/95 px-5 py-3 text-xs font-bold text-[#FAF7F2] shadow-2xl text-center backdrop-blur-md"
            role="status"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
