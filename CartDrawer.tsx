import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Edit3, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { AddonItem, CartItem, Language, MenuItem } from '../types';
import { formatCurrency, resolveCartLine } from '../utils/whatsapp';
import { t } from '../i18n/translations';

interface CartDrawerProps {
  open: boolean;
  lang: Language;
  cart: CartItem[];
  items: MenuItem[];
  addonGroups: Record<'koshary' | 'shawarma' | 'crepe', AddonItem[]>;
  onClose: () => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
  onEditItem: (cartItem: CartItem) => void;
  onClearCart: () => void;
  onProceedCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  lang,
  cart,
  items,
  addonGroups,
  onClose,
  onUpdateQty,
  onRemove,
  onEditItem,
  onClearCart,
  onProceedCheckout,
}) => {
  const strings = t(lang);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const resolvedLines = cart
    .map((ci) => resolveCartLine(ci, items, addonGroups))
    .filter((line): line is NonNullable<typeof line> => Boolean(line));

  const subtotal = resolvedLines.reduce((sum, line) => sum + line.lineTotal, 0);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={strings.cart.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: lang === 'ar' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: lang === 'ar' ? '-100%' : '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-s border-[#C9A24D]/35 bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[#5c0e16] px-5 py-4 text-[#FAF7F2]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={20} className="text-[#E0BF72]" />
                <h2 className="font-display text-lg font-extrabold">{strings.cart.title}</h2>
                <span className="rounded-full bg-[#C9A24D] px-2.5 py-0.5 text-xs font-black text-[#1E1B18] tabular-nums">
                  {cart.reduce((s, c) => s + c.quantity, 0)}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
              {resolvedLines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#7A141E]/10 text-[#7A141E] dark:text-[#E0BF72]">
                    <ShoppingBag size={30} />
                  </div>
                  <p className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {strings.cart.empty}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)] max-w-xs">
                    {strings.cart.emptyHint}
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 rounded-xl bg-[#7A141E] px-5 py-2.5 text-xs font-bold text-[#FAF7F2] cursor-pointer"
                  >
                    {strings.cart.browseMenu}
                  </button>
                </div>
              ) : (
                <>
                  {resolvedLines.map((line) => (
                    <div
                      key={line.cartItem.cartKey}
                      className="flex gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3"
                    >
                      <img
                        src={line.menuItem.image}
                        alt={lang === 'ar' ? line.menuItem.nameAr : line.menuItem.nameEn || line.menuItem.nameAr}
                        className="h-20 w-20 rounded-xl object-cover shrink-0 bg-[#1E1B18]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-[var(--text-primary)] leading-snug">
                            {lang === 'ar' ? line.menuItem.nameAr : line.menuItem.nameEn || line.menuItem.nameAr}
                          </h3>
                          <span className="text-sm font-black text-[#7A141E] dark:text-[#E0BF72] tabular-nums shrink-0">
                            {formatCurrency(line.lineTotal, lang)}
                          </span>
                        </div>

                        {line.menuItem.options.length > 1 && (
                          <p className="text-[11px] font-semibold text-[var(--text-secondary)] mt-0.5">
                            {lang === 'ar' ? line.option.labelAr : line.option.labelEn}
                          </p>
                        )}

                        {line.selectedAddons.length > 0 && (
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5 line-clamp-2">
                            +{' '}
                            {line.selectedAddons
                              .map((a) => (lang === 'ar' ? a.nameAr : a.nameEn))
                              .join(lang === 'ar' ? '، ' : ', ')}
                          </p>
                        )}

                        {line.cartItem.note && (
                          <p className="mt-1 rounded-lg bg-[#C9A24D]/12 px-2 py-1 text-[10px] font-medium text-[var(--text-secondary)]">
                            {line.cartItem.note}
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(line.cartItem.cartKey, -1)}
                              aria-label="Decrease quantity"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[var(--bg-surface-alt)] cursor-pointer"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="w-7 text-center text-xs font-black tabular-nums">
                              {line.cartItem.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(line.cartItem.cartKey, 1)}
                              aria-label="Increase quantity"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[var(--bg-surface-alt)] cursor-pointer"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onEditItem(line.cartItem)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[#C9A24D] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <Edit3 size={12} />
                              <span>{strings.cart.edit}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemove(line.cartItem.cartKey)}
                              aria-label={strings.cart.remove}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-red-700 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(strings.cart.confirmClear)) {
                          onClearCart();
                        }
                      }}
                      className="text-xs font-semibold text-red-700 dark:text-red-400 underline underline-offset-4 cursor-pointer"
                    >
                      {strings.cart.clearCart}
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            {resolvedLines.length > 0 && (
              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[var(--text-secondary)]">
                    {strings.cart.subtotal}
                  </span>
                  <span className="font-display text-xl font-black text-[var(--text-primary)] tabular-nums">
                    {formatCurrency(subtotal, lang)}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {strings.cart.deliveryNote}
                </p>
                <button
                  type="button"
                  onClick={onProceedCheckout}
                  className="w-full rounded-2xl bg-[#7A141E] hover:bg-[#8B151B] py-3.5 text-sm font-extrabold text-[#FAF7F2] shadow-lg transition-all active:scale-[0.98] cursor-pointer"
                >
                  {strings.cart.checkoutBtn}
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
