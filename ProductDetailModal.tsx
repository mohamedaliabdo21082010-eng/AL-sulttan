import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Info, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import type { AddonItem, CartItem, Language, MenuItem } from '../types';
import { formatCurrency } from '../utils/whatsapp';
import { t } from '../i18n/translations';
import { LikeBurstButton } from './LikeBurstButton';

interface ProductDetailModalProps {
  item: MenuItem | null;
  lang: Language;
  addonGroups: Record<'koshary' | 'shawarma' | 'crepe', AddonItem[]>;
  liked: boolean;
  likeCount: number;
  editingCartItem?: CartItem | null;
  onClose: () => void;
  onToggleLike: (itemId: string) => void;
  onConfirm: (payload: {
    menuItemId: string;
    optionId: string;
    addonIds: string[];
    quantity: number;
    note: string;
    editingCartKey?: string;
  }) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  item,
  lang,
  addonGroups,
  liked,
  likeCount,
  editingCartItem,
  onClose,
  onToggleLike,
  onConfirm,
}) => {
  const strings = t(lang);
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (!item) return;
    if (editingCartItem && editingCartItem.menuItemId === item.id) {
      setSelectedOptionId(editingCartItem.optionId);
      setSelectedAddons(editingCartItem.addonIds);
      setQuantity(editingCartItem.quantity);
      setNote(editingCartItem.note);
    } else {
      setSelectedOptionId(item.options[0]?.id ?? '');
      setSelectedAddons([]);
      setQuantity(1);
      setNote('');
    }
  }, [item, editingCartItem]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [item, onClose]);

  const addons: AddonItem[] =
    item?.addonGroupId ? addonGroups[item.addonGroupId] ?? [] : [];

  const activeOption =
    item?.options.find((o) => o.id === selectedOptionId) ?? item?.options[0];

  const addonsSum = selectedAddons.reduce((sum, id) => {
    const found = addons.find((a) => a.id === id);
    return sum + (found?.price ?? 0);
  }, 0);

  const unitTotal = (activeOption?.price ?? 0) + addonsSum;
  const finalTotal = unitTotal * quantity;
  const hasUnconfirmedSizes = Boolean(item?.options.some((o) => o.unconfirmed));

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId],
    );
  };

  return (
    <AnimatePresence>
      {item && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#C9A24D]/40 bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-3.5 right-3.5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20 hover:bg-[#7A141E] transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1">
              {/* Hero Image */}
              <div className="relative h-56 sm:h-72 overflow-hidden bg-[#1E1B18]">
                <img
                  src={item.image}
                  alt={lang === 'ar' ? item.nameAr : item.nameEn || item.nameAr}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-4 start-5 end-5 flex items-end justify-between gap-3">
                  <div>
                    <h2
                      id="product-modal-title"
                      className="font-display text-2xl sm:text-3xl font-black text-[#FAF7F2]"
                    >
                      {lang === 'ar' ? item.nameAr : item.nameEn || item.nameAr}
                    </h2>
                    {(lang === 'ar' ? item.nameEn : item.nameAr) && (
                      <p className="text-xs text-[#E0BF72] mt-0.5">
                        {lang === 'ar' ? item.nameEn : item.nameAr}
                      </p>
                    )}
                  </div>
                  <LikeBurstButton
                    size="md"
                    liked={liked}
                    count={likeCount}
                    onToggle={() => onToggleLike(item.id)}
                    ariaLabel="Toggle favorite"
                  />
                </div>
              </div>

              {/* Details Body */}
              <div className="p-5 sm:p-6 space-y-6">
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {lang === 'ar' ? item.descriptionAr : item.descriptionEn}
                </p>

                {/* Options (only rendered when item has more than 1 option) */}
                {item.options.length > 1 && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-display text-sm font-extrabold text-[var(--text-primary)]">
                        {strings.productModal.chooseOption}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {item.options.map((opt) => {
                        const isSelected = activeOption?.id === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSelectedOptionId(opt.id)}
                            className={`flex sm:flex-col items-center justify-between sm:justify-center gap-1 rounded-2xl border p-3.5 text-center transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#C9A24D] bg-[#7A141E]/8 dark:bg-[#7A141E]/35 ring-2 ring-[#C9A24D]/40'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#C9A24D]/60'
                            }`}
                          >
                            <span className="text-xs font-bold text-[var(--text-primary)]">
                              {lang === 'ar' ? opt.labelAr : opt.labelEn}
                            </span>
                            <span className="text-sm font-black text-[#7A141E] dark:text-[#E0BF72] tabular-nums">
                              {formatCurrency(opt.price, lang)}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {hasUnconfirmedSizes && (
                      <p className="mt-2.5 flex items-start gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <Info size={13} className="shrink-0 mt-0.5 text-[#A67F2D] dark:text-[#C9A24D]" />
                        <span>{strings.productModal.unconfirmedSizesNote}</span>
                      </p>
                    )}
                  </div>
                )}

                {/* Add-ons (only for items belonging to a category with real add-ons) */}
                {addons.length > 0 && (
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-[var(--text-primary)] mb-3">
                      {strings.productModal.addons}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {addons.map((addon) => {
                        const checked = selectedAddons.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddon(addon.id)}
                            className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-3 text-start transition-all cursor-pointer ${
                              checked
                                ? 'border-[#C9A24D] bg-[#7A141E]/8 dark:bg-[#7A141E]/35'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#C9A24D]/50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                  checked
                                    ? 'border-[#7A141E] bg-[#7A141E] text-white'
                                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                                }`}
                              >
                                {checked && <Check size={13} strokeWidth={3} />}
                              </span>
                              <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                                {lang === 'ar' ? addon.nameAr : addon.nameEn}
                                {addon.unconfirmedName && lang === 'ar' && (
                                  <span className="block text-[10px] font-normal text-[var(--text-muted)]">
                                    {strings.productModal.unconfirmedAddonNote}
                                  </span>
                                )}
                              </span>
                            </div>
                            <span className="text-xs font-extrabold text-[#7A141E] dark:text-[#E0BF72] tabular-nums shrink-0">
                              +{formatCurrency(addon.price, lang)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <label
                    htmlFor="item-note-input"
                    className="block font-display text-sm font-extrabold text-[var(--text-primary)] mb-2"
                  >
                    {strings.productModal.notes}
                  </label>
                  <textarea
                    id="item-note-input"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={strings.productModal.notesPlaceholder}
                    className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#C9A24D] resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 flex flex-wrap items-center gap-3">
              {/* Quantity Stepper */}
              <div className="inline-flex items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] cursor-pointer"
                >
                  <Minus size={16} />
                </button>
                <span className="w-10 text-center text-sm font-black tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-primary)] hover:bg-[var(--bg-surface-alt)] cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* Add / Save Button */}
              <button
                type="button"
                disabled={!item.available || !activeOption}
                onClick={() => {
                  if (!activeOption) return;
                  onConfirm({
                    menuItemId: item.id,
                    optionId: activeOption.id,
                    addonIds: selectedAddons,
                    quantity,
                    note,
                    editingCartKey: editingCartItem?.cartKey,
                  });
                }}
                className="flex-1 inline-flex items-center justify-between gap-3 rounded-2xl bg-[#7A141E] hover:bg-[#8B151B] disabled:opacity-45 disabled:cursor-not-allowed px-5 py-3.5 text-sm font-extrabold text-[#FAF7F2] shadow-lg transition-all active:scale-[0.98] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag size={18} />
                  {!item.available
                    ? strings.productModal.unavailable
                    : editingCartItem
                      ? strings.productModal.saveChanges
                      : strings.productModal.addToCart}
                </span>
                <span className="rounded-xl bg-[#C9A24D] px-3 py-1 text-xs font-black text-[#1E1B18] tabular-nums">
                  {formatCurrency(finalTotal, lang)}
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
