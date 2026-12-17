import { STORE_CONFIG } from '../data/catalog';

export function generateOrderId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `KODI-${num}`;
}

export function buildWhatsAppOrderMessage({
  orderId,
  items,
  customer,
  governorateLabel,
  paymentMethod,
  subtotal,
  shippingCost,
  total,
  hasOnePiece,
  lang = 'en',
}) {
  const isEn = lang === 'en';
  const cur = isEn ? 'EGP' : 'ج.م';

  const lines = isEn
    ? [`Hello Kodi`, `New Order: #${orderId}`, `━━━━━━━━━━━━━━`, `Order Items:`]
    : [`مرحباً Kodi`, `طلب جديد رقم: #${orderId}`, `━━━━━━━━━━━━━━`, `تفاصيل الطلب:`];

  items.forEach((item, idx) => {
    lines.push(`${idx + 1}) ${item.title} (${item.quantity}x) — ${item.unitPrice * item.quantity} ${cur}`);
    const specs = [];
    if (item.fitLabel) specs.push(item.fitLabel);
    if (item.colorName) specs.push(item.colorName);
    if (item.size) specs.push(`${isEn ? 'Size' : 'مقاس'}: ${item.size}`);
    if (item.placementLabel) specs.push(item.placementLabel);
    if (item.printTheme) specs.push(item.printTheme);
    if (specs.length) lines.push(`   • ${specs.join(' | ')}`);

    if (item.isOnePiece) {
      if (item.vibe) lines.push(`   • ${isEn ? 'Style' : 'الستايل'}: ${item.vibe}`);
      if (item.idea) lines.push(`   • ${isEn ? 'Idea' : 'الفكرة'}: ${item.idea}`);
      if (item.certName) lines.push(`   • ${isEn ? 'Certificate Name' : 'شهادة القطعة'}: ${item.certName}`);
      if (item.hasUploadedImage) {
        lines.push(
          isEn
            ? `   • I will attach my artwork image in this chat`
            : `   • سأقوم بإرفاق صورة التصميم في هذه المحادثة`
        );
        if (item.artworkEdits) {
          lines.push(`   • ${isEn ? 'Image Edits' : 'تعديلات الصورة'}: ${item.artworkEdits}`);
        }
      }
    }
  });

  lines.push(`━━━━━━━━━━━━━━`);
  lines.push(isEn ? `• Subtotal: ${subtotal} ${cur}` : `• المنتجات: ${subtotal} ${cur}`);
  lines.push(
    isEn
      ? `• Shipping (${governorateLabel}): ${shippingCost} ${cur}`
      : `• الشحن (${governorateLabel}): ${shippingCost} ${cur}`
  );
  lines.push(isEn ? `• Total: ${total} ${cur}` : `• الإجمالي: ${total} ${cur}`);

  if (hasOnePiece) {
    const deposit = Math.round(total * 0.5);
    lines.push(
      isEn
        ? `• OnePiece Custom: 50% deposit (${deposit} ${cur}) via ${paymentMethod}`
        : `• نظام OnePiece: عربون 50% (${deposit} ${cur}) عبر ${paymentMethod}`
    );
  } else {
    lines.push(isEn ? `• Payment: ${paymentMethod}` : `• الدفع: ${paymentMethod}`);
  }

  lines.push(`━━━━━━━━━━━━━━`);
  lines.push(isEn ? `• Name: ${customer.name}` : `• الاسم: ${customer.name}`);
  lines.push(isEn ? `• Phone: ${customer.phone}` : `• الموبايل: ${customer.phone}`);
  lines.push(isEn ? `• Address: ${customer.address}` : `• العنوان: ${customer.address}`);
  if (customer.notes?.trim()) {
    lines.push(isEn ? `• Notes: ${customer.notes.trim()}` : `• ملاحظات: ${customer.notes.trim()}`);
  }

  return lines.join('\n');
}

export function getWhatsAppUrl(message) {
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
