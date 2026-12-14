import { STORE_CONFIG } from '../data/catalog';

export function generateOrderId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `KODI-${num}`;
}

export function buildWhatsAppOrderMessage({
  orderId,
  items,
  customer,
  governorate,
  paymentMethod,
  subtotal,
  shippingCost,
  total,
  hasOnePiece,
}) {
  const lines = [
    `مرحباً Kodi 🖤`,
    `طلب جديد رقم: #${orderId}`,
    `━━━━━━━━━━━━━━`,
    `🛍️ تفاصيل الطلب:`,
  ];

  items.forEach((item, idx) => {
    lines.push(`${idx + 1}) ${item.title} (${item.quantity}x) — ${item.unitPrice * item.quantity} ج.م`);
    const specs = [];
    if (item.fitLabel) specs.push(`القَصّة: ${item.fitLabel}`);
    if (item.colorName) specs.push(`اللون: ${item.colorName}`);
    if (item.size) specs.push(`المقاس: ${item.size}`);
    if (item.placementLabel) specs.push(`مكان الطباعة: ${item.placementLabel}`);
    if (item.printTheme) specs.push(`التصميم: ${item.printTheme}`);
    if (specs.length) lines.push(`   • ${specs.join(' | ')}`);

    if (item.isOnePiece) {
      if (item.vibe) lines.push(`   • الستايل المطلوب: ${item.vibe}`);
      if (item.idea) lines.push(`   • فكرة التصميم: ${item.idea}`);
      if (item.certName) lines.push(`   • الاسم على شهادة 1/1: ${item.certName}`);
      if (item.hasUploadedImage) lines.push(`   • 📎 سأقوم بإرفاق صورة التصميم/المرجع في هذه المحادثة`);
    }
  });

  lines.push(`━━━━━━━━━━━━━━`);
  lines.push(`💰 الحساب:`);
  lines.push(`• المنتجات: ${subtotal} ج.م`);
  lines.push(`• الشحن (${governorate.label}): ${shippingCost} ج.م`);
  lines.push(`• الإجمالي: ${total} ج.م`);

  if (hasOnePiece) {
    const deposit = Math.round(total * 0.5);
    lines.push(`• 👑 نظام طلب OnePiece [1/1]: عربون 50% (${deposit} ج.م) عبر ${paymentMethod} لبدء التصميم وقفل النسخة باسمك.`);
  } else {
    lines.push(`• طريقة الدفع المختارة: ${paymentMethod}`);
  }

  lines.push(`━━━━━━━━━━━━━━`);
  lines.push(`📍 بيانات العميل:`);
  lines.push(`• الاسم: ${customer.name}`);
  lines.push(`• الموبايل: ${customer.phone}`);
  lines.push(`• العنوان: ${customer.address}`);
  if (customer.notes?.trim()) {
    lines.push(`• ملاحظات: ${customer.notes.trim()}`);
  }

  return lines.join('\n');
}

export function getWhatsAppUrl(message) {
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
