import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

const isConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes('YOUR_PROJECT_ID') &&
  !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY');

const supabase = isConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

export function isSupabaseOrdersEnabled() {
  return Boolean(supabase);
}

/**
 * Inserts a lightweight text-only order row into Supabase (anon INSERT-only policy).
 * Never chains .select() because public clients are blocked from reading orders.
 */
export async function submitOrderToSupabase({
  orderId,
  items,
  customer,
  governorateLabel,
  paymentMethod,
  subtotal,
  shippingCost,
  total,
  hasOnePiece,
  lang = 'ar',
}) {
  if (!supabase) {
    return { saved: false, reason: 'not_configured' };
  }

  const sanitizedItems = items.map((it) => ({
    id: it.id,
    title: it.title,
    quantity: it.quantity,
    unitPrice: it.unitPrice,
    colorId: it.colorId || null,
    colorName: it.colorName || '',
    size: it.size || '',
    fitLabel: it.fitLabel || '',
    placementLabel: it.placementLabel || '',
    printTheme: it.printTheme || '',
    vibe: it.vibe || '',
    idea: it.idea || '',
    certName: it.certName || '',
    hasUploadedImage: Boolean(it.hasUploadedImage),
    uploadedFileName: it.uploadedFileName || '',
    artworkEdits: it.artworkEdits || '',
    isOnePiece: Boolean(it.isOnePiece),
  }));

  const depositAmount = hasOnePiece ? Math.round(total * 0.5) : 0;

  const { error } = await supabase.from('orders').insert({
    order_number: orderId,
    status: 'new',
    customer_name: customer.name,
    customer_phone: customer.phone,
    governorate: governorateLabel,
    address: customer.address,
    payment_method: paymentMethod,
    notes: customer.notes?.trim() || '',
    items: sanitizedItems,
    subtotal,
    shipping_cost: shippingCost,
    total,
    cost_amount: 0,
    deposit_amount: depositAmount,
    deposit_paid: false,
    has_onepiece: Boolean(hasOnePiece),
    source: 'store',
    lang,
  });

  if (error) {
    return { saved: false, reason: error.message };
  }

  return { saved: true };
}
