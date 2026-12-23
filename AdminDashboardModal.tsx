import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Code2,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Tag,
  Utensils,
  X,
} from 'lucide-react';
import type {
  Branch,
  CategoryId,
  ContactConfig,
  DeveloperPromoConfig,
  Language,
  MenuItem,
  RestaurantDataStore,
} from '../types';
import { t } from '../i18n/translations';

interface AdminDashboardModalProps {
  open: boolean;
  lang: Language;
  dataStore: RestaurantDataStore;
  onClose: () => void;
  onUpdateStore: (next: RestaurantDataStore) => void;
  onResetDefaults: () => void;
  onResetPromoCooldown: () => void;
  onNotify: (msg: string) => void;
}

type AdminTab = 'menu' | 'addons' | 'branches' | 'promo';

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  open,
  lang,
  dataStore,
  onClose,
  onUpdateStore,
  onResetDefaults,
  onResetPromoCooldown,
  onNotify,
}) => {
  const strings = t(lang);
  const [tab, setTab] = useState<AdminTab>('menu');
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string>(dataStore.items[0]?.id ?? '');
  const [addingNew, setAddingNew] = useState(false);

  const [newItemDraft, setNewItemDraft] = useState<{
    nameAr: string;
    nameEn: string;
    categoryId: CategoryId;
    price: string;
    descriptionAr: string;
    image: string;
  }>({
    nameAr: '',
    nameEn: '',
    categoryId: 'koshary',
    price: '50',
    descriptionAr: '',
    image: '/images/food/koshary-classic.jpg',
  });

  const [promoDraft, setPromoDraft] = useState<DeveloperPromoConfig>(dataStore.developerPromo);
  const [contactsDraft, setContactsDraft] = useState<ContactConfig>(dataStore.contacts);
  const [branchesDraft, setBranchesDraft] = useState<Branch[]>(dataStore.branches);

  React.useEffect(() => {
    if (open) {
      setPromoDraft(dataStore.developerPromo);
      setContactsDraft(dataStore.contacts);
      setBranchesDraft(dataStore.branches);
    }
  }, [open, dataStore]);

  const filteredMenu = dataStore.items.filter((i) =>
    [i.nameAr, i.nameEn ?? ''].join(' ').toLowerCase().includes(menuSearch.trim().toLowerCase()),
  );
  const selectedItem = dataStore.items.find((i) => i.id === selectedItemId) ?? filteredMenu[0];

  const updateItem = (itemId: string, updater: (item: MenuItem) => MenuItem) => {
    onUpdateStore({
      ...dataStore,
      items: dataStore.items.map((item) => (item.id === itemId ? updater(item) : item)),
    });
  };

  const handleAddNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemDraft.nameAr.trim()) return;
    const priceVal = Number(newItemDraft.price);
    if (!Number.isFinite(priceVal) || priceVal < 0) return;

    const newItem: MenuItem = {
      id: `custom-${Date.now()}`,
      categoryId: newItemDraft.categoryId,
      nameAr: newItemDraft.nameAr.trim(),
      nameEn: newItemDraft.nameEn.trim() || undefined,
      descriptionAr: newItemDraft.descriptionAr.trim() || 'صنف مضاف من لوحة الإدارة.',
      descriptionEn: newItemDraft.descriptionAr.trim() || 'Item added via Admin Panel.',
      image: newItemDraft.image.trim() || '/images/food/hero-feast.jpg',
      options: [{ id: 'opt-1', labelAr: 'الاختيار الأساسي', labelEn: 'Standard', price: priceVal }],
      tags: [],
      available: true,
    };

    onUpdateStore({
      ...dataStore,
      items: [newItem, ...dataStore.items],
    });
    setSelectedItemId(newItem.id);
    setAddingNew(false);
    setNewItemDraft({
      nameAr: '',
      nameEn: '',
      categoryId: 'koshary',
      price: '50',
      descriptionAr: '',
      image: '/images/food/koshary-classic.jpg',
    });
    onNotify(strings.admin.saved);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={strings.admin.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/72 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#C9A24D]/45 bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[#5c0e16] px-5 py-4 text-[#FAF7F2]">
              <div className="flex items-center gap-2.5">
                <Settings size={20} className="text-[#E0BF72]" />
                <div>
                  <h2 className="font-display text-lg font-extrabold leading-none">
                    {strings.admin.title}
                  </h2>
                  <p className="text-[11px] text-[#E7DED1] mt-1">{strings.admin.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(strings.admin.resetAll + '?')) {
                      onResetDefaults();
                      onNotify(strings.admin.saved);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11px] font-bold cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span className="hidden sm:inline">{strings.admin.resetAll}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex overflow-x-auto no-scrollbar border-b border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] px-4">
              {([
                { id: 'menu' as AdminTab, label: strings.admin.tabs.menu, icon: <Utensils size={14} /> },
                { id: 'addons' as AdminTab, label: strings.admin.tabs.addons, icon: <Tag size={14} /> },
                { id: 'branches' as AdminTab, label: strings.admin.tabs.branches, icon: <MapPin size={14} /> },
                { id: 'promo' as AdminTab, label: strings.admin.tabs.promo, icon: <Code2 size={14} /> },
              ]).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-3 text-xs font-extrabold transition-colors cursor-pointer ${
                    tab === item.id
                      ? 'border-[#7A141E] text-[#7A141E] dark:border-[#E0BF72] dark:text-[#E0BF72]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {tab === 'menu' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-5 space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="search"
                        value={menuSearch}
                        onChange={(e) => setMenuSearch(e.target.value)}
                        placeholder={strings.searchPlaceholder}
                        className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setAddingNew((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#7A141E] px-3 py-2 text-xs font-bold text-[#FAF7F2] cursor-pointer"
                      >
                        <Plus size={14} />
                        <span>{lang === 'ar' ? 'جديد' : 'New'}</span>
                      </button>
                    </div>

                    <div className="max-h-[55vh] overflow-y-auto space-y-1.5 pe-1">
                      {filteredMenu.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setAddingNew(false);
                            setSelectedItemId(item.id);
                          }}
                          className={`w-full flex items-center justify-between gap-2 rounded-xl border p-2.5 text-start text-xs transition-colors cursor-pointer ${
                            !addingNew && selectedItem?.id === item.id
                              ? 'border-[#C9A24D] bg-[#7A141E]/8 dark:bg-[#7A141E]/30'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-page)]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-bold truncate">{item.nameAr}</p>
                            <p className="text-[10px] text-[var(--text-muted)] tabular-nums">
                              {item.options.map((o) => o.price).join(' / ')} ج
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {item.hidden && <EyeOff size={13} className="text-amber-600" />}
                            {!item.available && (
                              <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[9px] font-bold text-red-700 dark:text-red-300">
                                Off
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    {addingNew ? (
                      <form
                        onSubmit={handleAddNewItem}
                        className="rounded-2xl border border-[#C9A24D]/45 bg-[var(--bg-page)] p-5 space-y-3"
                      >
                        <h3 className="font-display text-base font-extrabold">
                          {lang === 'ar' ? 'إضافة صنف جديد' : 'Add New Menu Item'}
                        </h3>
                        <input
                          required
                          placeholder={lang === 'ar' ? 'اسم الصنف بالعربية' : 'Arabic name'}
                          value={newItemDraft.nameAr}
                          onChange={(e) => setNewItemDraft({ ...newItemDraft, nameAr: e.target.value })}
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
                        />
                        <input
                          placeholder={lang === 'ar' ? 'الاسم بالإنجليزية (اختياري)' : 'English name (optional)'}
                          value={newItemDraft.nameEn}
                          onChange={(e) => setNewItemDraft({ ...newItemDraft, nameEn: e.target.value })}
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <select
                            value={newItemDraft.categoryId}
                            onChange={(e) =>
                              setNewItemDraft({
                                ...newItemDraft,
                                categoryId: e.target.value as CategoryId,
                              })
                            }
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold"
                          >
                            {dataStore.categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.nameAr}
                              </option>
                            ))}
                          </select>
                          <input
                            required
                            type="number"
                            min="0"
                            value={newItemDraft.price}
                            onChange={(e) => setNewItemDraft({ ...newItemDraft, price: e.target.value })}
                            placeholder={lang === 'ar' ? 'السعر' : 'Price'}
                            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm tabular-nums"
                          />
                        </div>
                        <input
                          value={newItemDraft.image}
                          onChange={(e) => setNewItemDraft({ ...newItemDraft, image: e.target.value })}
                          placeholder="/images/food/..."
                          dir="ltr"
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                        />
                        <textarea
                          rows={2}
                          value={newItemDraft.descriptionAr}
                          onChange={(e) =>
                            setNewItemDraft({ ...newItemDraft, descriptionAr: e.target.value })
                          }
                          placeholder={lang === 'ar' ? 'الوصف' : 'Description'}
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A141E] px-5 py-2.5 text-xs font-bold text-[#FAF7F2] cursor-pointer"
                        >
                          <Check size={15} />
                          <span>{lang === 'ar' ? 'إضافة للمنيو' : 'Add Item'}</span>
                        </button>
                      </form>
                    ) : (
                      selectedItem && (
                        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-base font-extrabold">
                              {selectedItem.nameAr}
                            </h3>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  updateItem(selectedItem.id, (i) => ({
                                    ...i,
                                    available: !i.available,
                                  }))
                                }
                                className={`rounded-xl px-3 py-1.5 text-[11px] font-bold cursor-pointer ${
                                  selectedItem.available
                                    ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-red-600/15 text-red-700 dark:text-red-300'
                                }`}
                              >
                                {selectedItem.available
                                  ? lang === 'ar'
                                    ? 'متاح'
                                    : 'Available'
                                  : lang === 'ar'
                                    ? 'غير متاح'
                                    : 'Unavailable'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateItem(selectedItem.id, (i) => ({ ...i, hidden: !i.hidden }))
                                }
                                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-[11px] font-bold cursor-pointer"
                              >
                                {selectedItem.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                                <span>
                                  {selectedItem.hidden
                                    ? lang === 'ar'
                                      ? 'مخفي'
                                      : 'Hidden'
                                    : lang === 'ar'
                                      ? 'ظاهر'
                                      : 'Visible'}
                                </span>
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-bold">
                                {lang === 'ar' ? 'الاسم العربي' : 'Arabic Name'}
                              </label>
                              <input
                                value={selectedItem.nameAr}
                                onChange={(e) =>
                                  updateItem(selectedItem.id, (i) => ({
                                    ...i,
                                    nameAr: e.target.value,
                                  }))
                                }
                                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-bold">
                                {lang === 'ar' ? 'الاسم الإنجليزي' : 'English Name'}
                              </label>
                              <input
                                value={selectedItem.nameEn ?? ''}
                                onChange={(e) =>
                                  updateItem(selectedItem.id, (i) => ({
                                    ...i,
                                    nameEn: e.target.value,
                                  }))
                                }
                                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-[11px] font-bold">
                              {lang === 'ar' ? 'مسار الصورة' : 'Image Path'}
                            </label>
                            <input
                              dir="ltr"
                              value={selectedItem.image}
                              onChange={(e) =>
                                updateItem(selectedItem.id, (i) => ({
                                  ...i,
                                  image: e.target.value,
                                }))
                              }
                              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-bold">
                              {lang === 'ar' ? 'الوصف' : 'Description'}
                            </label>
                            <textarea
                              rows={2}
                              value={selectedItem.descriptionAr}
                              onChange={(e) =>
                                updateItem(selectedItem.id, (i) => ({
                                  ...i,
                                  descriptionAr: e.target.value,
                                }))
                              }
                              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                            />
                          </div>

                          {/* Options / Prices / Labels */}
                          <div className="space-y-2">
                            <p className="text-xs font-extrabold">
                              {lang === 'ar' ? 'الاختيارات والأسعار' : 'Options & Prices'}
                            </p>
                            {selectedItem.options.map((opt) => (
                              <div key={opt.id} className="grid grid-cols-3 gap-2">
                                <input
                                  value={opt.labelAr}
                                  onChange={(e) =>
                                    updateItem(selectedItem.id, (i) => ({
                                      ...i,
                                      options: i.options.map((o) =>
                                        o.id === opt.id
                                          ? { ...o, labelAr: e.target.value, unconfirmed: false }
                                          : o,
                                      ),
                                    }))
                                  }
                                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs"
                                />
                                <input
                                  value={opt.labelEn}
                                  onChange={(e) =>
                                    updateItem(selectedItem.id, (i) => ({
                                      ...i,
                                      options: i.options.map((o) =>
                                        o.id === opt.id ? { ...o, labelEn: e.target.value } : o,
                                      ),
                                    }))
                                  }
                                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  value={opt.price}
                                  onChange={(e) =>
                                    updateItem(selectedItem.id, (i) => ({
                                      ...i,
                                      options: i.options.map((o) =>
                                        o.id === opt.id
                                          ? { ...o, price: Number(e.target.value) || 0 }
                                          : o,
                                      ),
                                    }))
                                  }
                                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-bold tabular-nums"
                                />
                              </div>
                            ))}
                          </div>

                          <div>
                            <label className="text-[11px] font-bold">
                              {lang === 'ar'
                                ? 'عدد المبيعات الفعلية (يفعّل فلتر الأكثر مبيعاً عند > 0)'
                                : 'Verified Sales Count (enables Best Sellers filter when > 0)'}
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={selectedItem.salesCount ?? 0}
                              onChange={(e) =>
                                updateItem(selectedItem.id, (i) => ({
                                  ...i,
                                  salesCount: Number(e.target.value) || 0,
                                }))
                              }
                              className="mt-1 w-32 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs tabular-nums"
                            />
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {tab === 'addons' && (
                <div className="space-y-6">
                  {(['koshary', 'shawarma', 'crepe'] as const).map((groupKey) => (
                    <div
                      key={groupKey}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 sm:p-5"
                    >
                      <h3 className="font-display text-sm font-extrabold uppercase mb-3 text-[#7A141E] dark:text-[#E0BF72]">
                        {groupKey === 'koshary'
                          ? lang === 'ar'
                            ? 'إضافات الكشري'
                            : 'Koshary Add-ons'
                          : groupKey === 'shawarma'
                            ? lang === 'ar'
                              ? 'إضافات الشاورما (يمكن تأكيد اسم الاختيار الأخير هنا)'
                              : 'Shawarma Add-ons (confirm unconfirmed 3rd item here)'
                            : lang === 'ar'
                              ? 'إضافات الكريب'
                              : 'Crepe Add-ons'}
                      </h3>
                      <div className="space-y-2">
                        {dataStore.addonGroups[groupKey].map((addon) => (
                          <div key={addon.id} className="grid grid-cols-12 gap-2 items-center">
                            <input
                              value={addon.nameAr}
                              onChange={(e) =>
                                onUpdateStore({
                                  ...dataStore,
                                  addonGroups: {
                                    ...dataStore.addonGroups,
                                    [groupKey]: dataStore.addonGroups[groupKey].map((a) =>
                                      a.id === addon.id
                                        ? { ...a, nameAr: e.target.value, unconfirmedName: false }
                                        : a,
                                    ),
                                  },
                                })
                              }
                              className="col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                            />
                            <input
                              value={addon.nameEn}
                              onChange={(e) =>
                                onUpdateStore({
                                  ...dataStore,
                                  addonGroups: {
                                    ...dataStore.addonGroups,
                                    [groupKey]: dataStore.addonGroups[groupKey].map((a) =>
                                      a.id === addon.id ? { ...a, nameEn: e.target.value } : a,
                                    ),
                                  },
                                })
                              }
                              className="col-span-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                            />
                            <input
                              type="number"
                              min="0"
                              value={addon.price}
                              onChange={(e) =>
                                onUpdateStore({
                                  ...dataStore,
                                  addonGroups: {
                                    ...dataStore.addonGroups,
                                    [groupKey]: dataStore.addonGroups[groupKey].map((a) =>
                                      a.id === addon.id
                                        ? { ...a, price: Number(e.target.value) || 0 }
                                        : a,
                                    ),
                                  },
                                })
                              }
                              className="col-span-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold tabular-nums"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'branches' && (
                <div className="space-y-5 max-w-3xl">
                  <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5 space-y-3">
                    <h3 className="font-display text-sm font-extrabold">
                      {lang === 'ar' ? 'إعدادات واتساب وأرقام التواصل' : 'WhatsApp & Phone Numbers'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold">
                          {lang === 'ar' ? 'رقم واتساب الطلبات الأساسي' : 'Primary WhatsApp Number'}
                        </label>
                        <input
                          dir="ltr"
                          value={contactsDraft.primaryWhatsApp}
                          onChange={(e) =>
                            setContactsDraft({
                              ...contactsDraft,
                              primaryWhatsApp: e.target.value,
                              primaryWhatsAppIntl: e.target.value.replace(/\D/g, ''),
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold">
                          {lang === 'ar' ? 'جميع الأرقام (مفصولة بفاصلة)' : 'All Phones (comma separated)'}
                        </label>
                        <input
                          dir="ltr"
                          value={contactsDraft.phones.join(', ')}
                          onChange={(e) =>
                            setContactsDraft({
                              ...contactsDraft,
                              phones: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  {branchesDraft.map((br, idx) => (
                    <div
                      key={br.id}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          value={br.nameAr}
                          onChange={(e) =>
                            setBranchesDraft(
                              branchesDraft.map((b, i) =>
                                i === idx ? { ...b, nameAr: e.target.value } : b,
                              ),
                            )
                          }
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold"
                        />
                        <input
                          value={br.addressAr}
                          onChange={(e) =>
                            setBranchesDraft(
                              branchesDraft.map((b, i) =>
                                i === idx ? { ...b, addressAr: e.target.value } : b,
                              ),
                            )
                          }
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                        />
                      </div>
                      <input
                        dir="ltr"
                        value={br.mapSearchUrl}
                        onChange={(e) =>
                          setBranchesDraft(
                            branchesDraft.map((b, i) =>
                              i === idx ? { ...b, mapSearchUrl: e.target.value } : b,
                            ),
                          )
                        }
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                      />
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStore({
                        ...dataStore,
                        contacts: contactsDraft,
                        branches: branchesDraft,
                      });
                      onNotify(strings.admin.saved);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#7A141E] px-5 py-2.5 text-xs font-bold text-[#FAF7F2] cursor-pointer"
                  >
                    <Save size={14} />
                    <span>{lang === 'ar' ? 'حفظ الفروع والأرقام' : 'Save Branches & Phones'}</span>
                  </button>
                </div>
              )}

              {tab === 'promo' && (
                <div className="space-y-4 max-w-2xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-extrabold">
                      {promoDraft.brandName}
                    </h3>
                    <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={promoDraft.enabled}
                        onChange={(e) =>
                          setPromoDraft({ ...promoDraft, enabled: e.target.checked })
                        }
                      />
                      <span>{lang === 'ar' ? 'تفعيل الإعلان' : 'Enabled'}</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold">
                        {lang === 'ar' ? 'رابط البروفايل' : 'Profile URL'}
                      </label>
                      <input
                        dir="ltr"
                        value={promoDraft.profileUrl}
                        onChange={(e) =>
                          setPromoDraft({ ...promoDraft, profileUrl: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold">
                        {lang === 'ar' ? 'مسار الصورة الشخصية' : 'Portrait Image Path'}
                      </label>
                      <input
                        dir="ltr"
                        value={promoDraft.imagePath}
                        onChange={(e) =>
                          setPromoDraft({ ...promoDraft, imagePath: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold">
                        {lang === 'ar' ? 'مدة عدم التكرار (بالأيام)' : 'Cooldown Period (Days)'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={promoDraft.cooldownDays}
                        onChange={(e) =>
                          setPromoDraft({
                            ...promoDraft,
                            cooldownDays: Math.max(1, Number(e.target.value) || 7),
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold">
                        {lang === 'ar' ? 'تأخير الظهور (مللي ثانية)' : 'Initial Delay (ms)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={promoDraft.initialDelayMs}
                        onChange={(e) =>
                          setPromoDraft({
                            ...promoDraft,
                            initialDelayMs: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStore({ ...dataStore, developerPromo: promoDraft });
                        onNotify(strings.admin.saved);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A141E] px-5 py-2.5 text-xs font-bold text-[#FAF7F2] cursor-pointer"
                    >
                      <Save size={14} />
                      <span>{lang === 'ar' ? 'حفظ إعدادات الإعلان' : 'Save Promo Settings'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onResetPromoCooldown();
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9A24D] px-4 py-2.5 text-xs font-bold text-[#8B681F] dark:text-[#E0BF72] cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>
                        {lang === 'ar'
                          ? 'إعادة تعيين المدة ومعاينة الإعلان'
                          : 'Reset Cooldown & Preview Ad'}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
