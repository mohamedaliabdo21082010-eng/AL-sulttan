import type {
  AddonItem,
  Branch,
  CartItem,
  ContactConfig,
  CustomerProfile,
  MenuItem,
} from '../types';

export function buildCartKey(
  menuItemId: string,
  optionId: string,
  addonIds: string[],
  note: string,
): string {
  const sortedAddons = [...addonIds].sort().join(',');
  const normalizedNote = note.trim().replace(/\s+/g, ' ').toLowerCase();
  return `${menuItemId}__${optionId}__[${sortedAddons}]__${normalizedNote}`;
}

export function resolveCartLine(
  cartItem: CartItem,
  items: MenuItem[],
  addonGroups: Record<'koshary' | 'shawarma' | 'crepe', AddonItem[]>,
) {
  const menuItem = items.find((item) => item.id === cartItem.menuItemId);
  if (!menuItem) return null;
  const option =
    menuItem.options.find((opt) => opt.id === cartItem.optionId) ?? menuItem.options[0];
  const groupAddons = menuItem.addonGroupId ? addonGroups[menuItem.addonGroupId] ?? [] : [];
  const selectedAddons = cartItem.addonIds
    .map((id) => groupAddons.find((addon) => addon.id === id))
    .filter((addon): addon is AddonItem => Boolean(addon));

  const addonsTotal = selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
  const unitPrice = option.price + addonsTotal;
  const lineTotal = unitPrice * cartItem.quantity;

  return {
    cartItem,
    menuItem,
    option,
    selectedAddons,
    addonsTotal,
    unitPrice,
    lineTotal,
  };
}

export function normalizeWhatsAppNumber(intlNumber: string): string {
  const digits = intlNumber.replace(/\D/g, '');
  if (digits.startsWith('20')) return digits;
  if (digits.startsWith('01')) return `2${digits}`;
  return digits;
}

export function buildDirectWhatsAppUrl(
  contacts: ContactConfig,
  message?: string,
): string {
  const phone = normalizeWhatsAppNumber(contacts.primaryWhatsAppIntl || contacts.primaryWhatsApp);
  const text = encodeURIComponent(message || contacts.defaultGreetingAr);
  return `https://wa.me/${phone}?text=${text}`;
}

export interface WhatsAppOrderPayload {
  cart: CartItem[];
  items: MenuItem[];
  addonGroups: Record<'koshary' | 'shawarma' | 'crepe', AddonItem[]>;
  customer: CustomerProfile;
  branch: Branch;
  contacts: ContactConfig;
}

export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const { cart, items, addonGroups, customer, branch, contacts } = payload;

  const lines: string[] = [];
  lines.push('*طلب جديد من موقع مطعم السلطان*');
  lines.push('━━━━━━━━━━━━━━━━');
  lines.push('');

  lines.push('*بيانات العميل:*');
  lines.push(`• الاسم: ${customer.name.trim()}`);
  lines.push(`• رقم الهاتف: ${customer.phone.trim()}`);
  if (customer.altPhone.trim()) {
    lines.push(`• رقم بديل: ${customer.altPhone.trim()}`);
  }
  lines.push('');

  lines.push('*طريقة الاستلام:*');
  lines.push(
    customer.fulfillmentMethod === 'delivery'
      ? '• توصيل لحد باب البيت (دليفري)'
      : '• استلام من المطعم',
  );
  lines.push(`• الفرع المختار: ${branch.nameAr} (${branch.addressAr})`);

  if (customer.fulfillmentMethod === 'delivery') {
    lines.push(`• المنطقة: ${customer.area.trim()}`);
    lines.push(`• العنوان بالتفصيل: ${customer.address.trim()}`);
    if (customer.landmark.trim()) {
      lines.push(`• علامة مميزة: ${customer.landmark.trim()}`);
    }
  }
  lines.push('');

  lines.push('*تفاصيل الطلب:*');
  let itemsSubtotal = 0;

  cart.forEach((cartItem, idx) => {
    const resolved = resolveCartLine(cartItem, items, addonGroups);
    if (!resolved) return;
    const { menuItem, option, selectedAddons, lineTotal } = resolved;
    itemsSubtotal += lineTotal;

    const optionPart =
      menuItem.options.length > 1 ? ` — (${option.labelAr}: ${option.price} جنيه)` : '';
    lines.push(`${idx + 1}. *${menuItem.nameAr}*${optionPart}`);
    lines.push(`   الكمية: ${cartItem.quantity} × ${resolved.unitPrice} جنيه = *${lineTotal} جنيه*`);

    if (selectedAddons.length > 0) {
      const addonList = selectedAddons
        .map((addon) => `${addon.nameAr} (+${addon.price} ج)`)
        .join('، ');
      lines.push(`   الإضافات: ${addonList}`);
    }

    if (cartItem.note.trim()) {
      lines.push(`   ملاحظة الصنف: ${cartItem.note.trim()}`);
    }
  });

  if (customer.generalNotes.trim()) {
    lines.push('');
    lines.push(`*ملاحظات عامة للطلب:* ${customer.generalNotes.trim()}`);
  }

  lines.push('');
  lines.push('━━━━━━━━━━━━━━━━');
  lines.push(`*إجمالي الأصناف:* ${itemsSubtotal} جنيه`);
  if (customer.fulfillmentMethod === 'delivery') {
    lines.push(`*رسوم التوصيل:* ${contacts.deliveryFeeNoteAr}`);
    lines.push(
      `*الإجمالي النهائي:* ${itemsSubtotal} جنيه + رسوم التوصيل (يتم تأكيدها من الفرع)`,
    );
  } else {
    lines.push('*الإجمالي النهائي (استلام من المطعم):* ' + itemsSubtotal + ' جنيه');
  }
  lines.push(`_${contacts.taxNoteAr}_`);

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(payload: WhatsAppOrderPayload): string {
  const message = buildWhatsAppOrderMessage(payload);
  return buildDirectWhatsAppUrl(payload.contacts, message);
}

export function formatCurrency(amount: number, lang: 'ar' | 'en'): string {
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US').format(amount);
  return lang === 'ar' ? `${formatted} جنيه` : `${formatted} EGP`;
}

export function formatDigits(amount: number): string {
  return String(amount);
}
