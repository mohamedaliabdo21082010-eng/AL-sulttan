import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type {
  AddonItem,
  Branch,
  CartItem,
  ContactConfig,
  CustomerProfile,
  FulfillmentMethod,
  Language,
  MenuItem,
} from '../types';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  formatCurrency,
  resolveCartLine,
} from '../utils/whatsapp';
import { t } from '../i18n/translations';

interface CheckoutModalProps {
  open: boolean;
  lang: Language;
  cart: CartItem[];
  items: MenuItem[];
  addonGroups: Record<'koshary' | 'shawarma' | 'crepe', AddonItem[]>;
  branches: Branch[];
  contacts: ContactConfig;
  customerProfile: CustomerProfile;
  onClose: () => void;
  onSaveCustomerProfile: (profile: CustomerProfile) => void;
  onClearCustomerProfile: () => void;
  onClearCartAfterSend: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  lang,
  cart,
  items,
  addonGroups,
  branches,
  contacts,
  customerProfile,
  onClose,
  onSaveCustomerProfile,
  onClearCustomerProfile,
  onClearCartAfterSend,
}) => {
  const strings = t(lang);
  const [form, setForm] = useState<CustomerProfile>(customerProfile);
  const [error, setError] = useState<string>('');
  const [preparedUrl, setPreparedUrl] = useState<string>('');
  const [preparedMessage, setPreparedMessage] = useState<string>('');

  useEffect(() => {
    if (open) {
      setForm(customerProfile);
      setError('');
      setPreparedUrl('');
      setPreparedMessage('');
    }
  }, [open, customerProfile]);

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
    .filter((l): l is NonNullable<typeof l> => Boolean(l));

  const subtotal = resolvedLines.reduce((sum, l) => sum + l.lineTotal, 0);
  const selectedBranch = branches.find((b) => b.id === form.branchId) ?? branches[0];

  const updateField = <K extends keyof CustomerProfile>(key: K, value: CustomerProfile[K]) => {
    const next = { ...form, [key]: value, updatedAt: Date.now() };
    setForm(next);
    onSaveCustomerProfile(next);
    if (error) setError('');
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedLines.length === 0) {
      setError(strings.checkout.validationRequired);
      return;
    }

    const cleanedPhone = form.phone.replace(/\D/g, '');
    if (!form.name.trim()) {
      setError(strings.checkout.validationRequired);
      return;
    }
    if (cleanedPhone.length < 8 || !/^(01[0125]\d{8}|2\d{7,9}|\d{8,15})$/.test(cleanedPhone)) {
      setError(strings.checkout.validationPhone);
      return;
    }

    if (form.fulfillmentMethod === 'delivery') {
      if (!form.area.trim() || !form.address.trim()) {
        setError(strings.checkout.validationRequired);
        return;
      }
    }

    onSaveCustomerProfile({ ...form, updatedAt: Date.now() });

    const payload = {
      cart,
      items,
      addonGroups,
      customer: form,
      branch: selectedBranch,
      contacts,
    };

    const msg = buildWhatsAppOrderMessage(payload);
    const url = buildWhatsAppOrderUrl(payload);
    setPreparedMessage(msg);
    setPreparedUrl(url);

    // Open WhatsApp in a new tab WITHOUT clearing the cart!
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            className="relative z-10 flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-[#C9A24D]/45 bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#C9A24D]/35 bg-[#5c0e16] px-5 py-4 text-[#FAF7F2]">
              <div className="flex items-center gap-2.5">
                <MessageCircle size={20} className="text-[#E0BF72]" />
                <h2 id="checkout-modal-title" className="font-display text-lg font-extrabold">
                  {strings.checkout.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close checkout"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {preparedUrl ? (
              /* Confirmation & Manual Send Instructions State */
              <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
                <div className="rounded-3xl border border-[#C9A24D]/50 bg-[#C9A24D]/10 p-6 text-center">
                  <CheckCircle2 size={44} className="mx-auto text-[#7A141E] dark:text-[#E0BF72] mb-3" />
                  <h3 className="font-display text-2xl font-black text-[var(--text-primary)]">
                    {strings.checkout.sentInstructionsTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] max-w-xl mx-auto">
                    {strings.checkout.sentInstructionsBody}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold text-[var(--text-muted)] mb-2">
                    {lang === 'ar'
                      ? `معاينة الرسالة المُجهزة لرقم (${contacts.primaryWhatsApp}):`
                      : `Prepared message preview for (${contacts.primaryWhatsApp}):`}
                  </p>
                  <pre
                    dir="rtl"
                    className="max-h-60 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 text-xs leading-relaxed text-[var(--text-primary)] font-sans"
                  >
                    {preparedMessage}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={preparedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#1F8A4C] hover:bg-[#19723e] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg"
                  >
                    <MessageCircle size={18} />
                    <span>{strings.checkout.reopenWhatsApp}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      onClearCartAfterSend();
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl bg-[#7A141E] hover:bg-[#8B151B] px-5 py-3.5 text-sm font-bold text-[#FAF7F2] cursor-pointer"
                  >
                    <span>{strings.checkout.clearCartAfterSend}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreparedUrl('')}
                    className="rounded-2xl border border-[var(--border-subtle)] px-5 py-3.5 text-sm font-bold text-[var(--text-primary)] hover:border-[#C9A24D] cursor-pointer"
                  >
                    {strings.checkout.editOrder}
                  </button>
                </div>
              </div>
            ) : (
              /* Checkout Form + Live Summary */
              <form
                onSubmit={handleConfirm}
                className="flex flex-col lg:grid lg:grid-cols-12 overflow-y-auto flex-1"
              >
                {/* Left/Main Form */}
                <div className="lg:col-span-7 p-5 sm:p-6 space-y-5 lg:border-e lg:border-[var(--border-subtle)]">
                  {/* Local Privacy Notice */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C9A24D]/35 bg-[#C9A24D]/10 px-4 py-3 text-xs">
                    <div className="flex items-start gap-2 text-[var(--text-secondary)] flex-1 min-w-[200px]">
                      <ShieldCheck size={16} className="text-[#A67F2D] dark:text-[#E0BF72] shrink-0 mt-0.5" />
                      <span>{strings.checkout.savedNotice}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClearCustomerProfile();
                        setForm({
                          name: '',
                          phone: '',
                          altPhone: '',
                          address: '',
                          area: '',
                          landmark: '',
                          generalNotes: '',
                          fulfillmentMethod: form.fulfillmentMethod,
                          branchId: form.branchId,
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 px-2.5 py-1.5 text-[11px] font-bold text-red-700 dark:text-red-400 hover:bg-red-500/10 cursor-pointer shrink-0"
                    >
                      <Trash2 size={12} />
                      <span>{strings.checkout.clearSavedData}</span>
                    </button>
                  </div>

                  {/* Fulfillment Toggle */}
                  <div>
                    <label className="block font-display text-sm font-extrabold text-[var(--text-primary)] mb-2.5">
                      {strings.checkout.fulfillmentLabel}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {([
                        {
                          key: 'delivery' as FulfillmentMethod,
                          title: strings.checkout.deliveryOption,
                          sub: strings.checkout.deliverySub,
                          icon: <Truck size={20} />,
                        },
                        {
                          key: 'pickup' as FulfillmentMethod,
                          title: strings.checkout.pickupOption,
                          sub: strings.checkout.pickupSub,
                          icon: <Store size={20} />,
                        },
                      ]).map((mode) => {
                        const active = form.fulfillmentMethod === mode.key;
                        return (
                          <button
                            key={mode.key}
                            type="button"
                            onClick={() => updateField('fulfillmentMethod', mode.key)}
                            className={`flex items-start gap-3 rounded-2xl border p-4 text-start transition-all cursor-pointer ${
                              active
                                ? 'border-[#C9A24D] bg-[#7A141E]/8 dark:bg-[#7A141E]/35 ring-2 ring-[#C9A24D]/40'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[#C9A24D]/60'
                            }`}
                          >
                            <span
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                active
                                  ? 'bg-[#7A141E] text-[#E0BF72]'
                                  : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {mode.icon}
                            </span>
                            <div>
                              <p className="text-sm font-extrabold text-[var(--text-primary)]">
                                {mode.title}
                              </p>
                              <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                                {mode.sub}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Branch Selection */}
                  <div>
                    <label
                      htmlFor="checkout-branch"
                      className="block font-display text-sm font-extrabold text-[var(--text-primary)] mb-2"
                    >
                      {strings.checkout.branchLabel}
                    </label>
                    <select
                      id="checkout-branch"
                      value={form.branchId}
                      onChange={(e) => updateField('branchId', e.target.value)}
                      className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#C9A24D]"
                    >
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {lang === 'ar'
                            ? `${b.nameAr} — ${b.addressAr}`
                            : `${b.nameEn} — ${b.addressEn}`}
                        </option>
                      ))}
                    </select>
                    {form.fulfillmentMethod === 'pickup' && selectedBranch && (
                      <div className="mt-2 flex items-start gap-2 rounded-xl bg-[var(--bg-surface-alt)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                        <MapPin size={15} className="text-[#7A141E] dark:text-[#E0BF72] shrink-0 mt-0.5" />
                        <span>
                          <strong>{lang === 'ar' ? selectedBranch.nameAr : selectedBranch.nameEn}:</strong>{' '}
                          {lang === 'ar' ? selectedBranch.addressAr : selectedBranch.addressEn}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Customer Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="sm:col-span-2">
                      <label htmlFor="cust-name" className="block text-xs font-bold mb-1.5">
                        {strings.checkout.nameLabel}
                      </label>
                      <input
                        id="cust-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        placeholder={strings.checkout.namePlaceholder}
                        className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24D]"
                      />
                    </div>
                    <div>
                      <label htmlFor="cust-phone" className="block text-xs font-bold mb-1.5">
                        {strings.checkout.phoneLabel}
                      </label>
                      <input
                        id="cust-phone"
                        type="tel"
                        required
                        dir="ltr"
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder={strings.checkout.phonePlaceholder}
                        className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C9A24D]"
                      />
                    </div>
                    <div>
                      <label htmlFor="cust-alt-phone" className="block text-xs font-bold mb-1.5">
                        {strings.checkout.altPhoneLabel}
                      </label>
                      <input
                        id="cust-alt-phone"
                        type="tel"
                        dir="ltr"
                        value={form.altPhone}
                        onChange={(e) => updateField('altPhone', e.target.value)}
                        placeholder={strings.checkout.phonePlaceholder}
                        className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C9A24D]"
                      />
                    </div>
                  </div>

                  {/* Delivery-Only Address Fields */}
                  {form.fulfillmentMethod === 'delivery' && (
                    <div className="space-y-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)]/55 p-4">
                      <div>
                        <label htmlFor="cust-area" className="block text-xs font-bold mb-1.5">
                          {strings.checkout.areaLabel}
                        </label>
                        <input
                          id="cust-area"
                          type="text"
                          required
                          value={form.area}
                          onChange={(e) => updateField('area', e.target.value)}
                          placeholder={strings.checkout.areaPlaceholder}
                          className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24D]"
                        />
                      </div>
                      <div>
                        <label htmlFor="cust-address" className="block text-xs font-bold mb-1.5">
                          {strings.checkout.addressLabel}
                        </label>
                        <textarea
                          id="cust-address"
                          rows={2}
                          required
                          value={form.address}
                          onChange={(e) => updateField('address', e.target.value)}
                          placeholder={strings.checkout.addressPlaceholder}
                          className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24D] resize-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="cust-landmark" className="block text-xs font-bold mb-1.5">
                          {strings.checkout.landmarkLabel}
                        </label>
                        <input
                          id="cust-landmark"
                          type="text"
                          value={form.landmark}
                          onChange={(e) => updateField('landmark', e.target.value)}
                          placeholder={strings.checkout.landmarkPlaceholder}
                          className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24D]"
                        />
                      </div>
                    </div>
                  )}

                  {/* General Notes */}
                  <div>
                    <label htmlFor="cust-notes" className="block text-xs font-bold mb-1.5">
                      {strings.checkout.generalNotesLabel}
                    </label>
                    <textarea
                      id="cust-notes"
                      rows={2}
                      value={form.generalNotes}
                      onChange={(e) => updateField('generalNotes', e.target.value)}
                      placeholder={strings.checkout.generalNotesPlaceholder}
                      className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24D] resize-none"
                    />
                  </div>
                </div>

                {/* Right/Summary Panel */}
                <div className="lg:col-span-5 flex flex-col bg-[var(--bg-surface-alt)]/55 p-5 sm:p-6">
                  <h3 className="font-display text-base font-extrabold text-[var(--text-primary)] mb-4">
                    {strings.checkout.orderSummary}
                  </h3>

                  <div className="space-y-3 flex-1 max-h-64 lg:max-h-none overflow-y-auto pe-1 mb-5">
                    {resolvedLines.map((line) => (
                      <div
                        key={line.cartItem.cartKey}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs"
                      >
                        <div className="flex justify-between gap-2 font-bold">
                          <span>
                            {line.cartItem.quantity}×{' '}
                            {lang === 'ar'
                              ? line.menuItem.nameAr
                              : line.menuItem.nameEn || line.menuItem.nameAr}
                          </span>
                          <span className="tabular-nums text-[#7A141E] dark:text-[#E0BF72] shrink-0">
                            {formatCurrency(line.lineTotal, lang)}
                          </span>
                        </div>
                        {line.menuItem.options.length > 1 && (
                          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                            {lang === 'ar' ? line.option.labelAr : line.option.labelEn}
                          </p>
                        )}
                        {line.selectedAddons.length > 0 && (
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                            +{' '}
                            {line.selectedAddons
                              .map((a) => (lang === 'ar' ? a.nameAr : a.nameEn))
                              .join(lang === 'ar' ? '، ' : ', ')}
                          </p>
                        )}
                        {line.cartItem.note && (
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                            ({line.cartItem.note})
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-secondary)]">
                        {strings.checkout.itemsTotal}
                      </span>
                      <span className="font-bold tabular-nums">
                        {formatCurrency(subtotal, lang)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[var(--text-secondary)]">
                        {strings.checkout.deliveryFee}
                      </span>
                      <span className="font-semibold text-[#7A141E] dark:text-[#E0BF72] text-end">
                        {form.fulfillmentMethod === 'delivery'
                          ? lang === 'ar'
                            ? contacts.deliveryFeeNoteAr
                            : contacts.deliveryFeeNoteEn
                          : strings.checkout.pickupFree}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-[var(--border-subtle)] pt-3">
                      <span className="font-display font-extrabold">
                        {strings.checkout.totalEstimate}
                      </span>
                      <div className="text-end">
                        <p className="font-display text-xl font-black text-[#7A141E] dark:text-[#E0BF72] tabular-nums">
                          {formatCurrency(subtotal, lang)}
                        </p>
                        {form.fulfillmentMethod === 'delivery' && (
                          <p className="text-[10px] text-[var(--text-muted)]">
                            {strings.checkout.totalPlusDelivery}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-bold text-red-700 dark:text-red-300"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1F8A4C] hover:bg-[#19723e] py-4 text-sm font-extrabold text-white shadow-xl transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <MessageCircle size={19} />
                    <span>{strings.checkout.confirmWhatsApp}</span>
                  </button>

                  <p className="mt-2.5 text-center text-[10px] text-[var(--text-muted)]">
                    {lang === 'ar' ? contacts.taxNoteAr : contacts.taxNoteEn} —{' '}
                    <span dir="ltr">{contacts.primaryWhatsApp}</span>
                  </p>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
