import { createClient } from '@supabase/supabase-js';
import { getCartArtworkBlob, clearCartArtworks } from './artworkCache';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
)?.trim();

const isConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseKey) &&
  !supabaseUrl.includes('YOUR_PROJECT_ID') &&
  !supabaseKey.includes('YOUR_SUPABASE');

const supabase = isConfigured ? createClient(supabaseUrl, supabaseKey) : null;

export function isSupabaseOrdersEnabled() {
  return Boolean(supabase);
}

async function uploadOrderArtwork(orderId, itemIndex, itemKey) {
  if (!supabase || !itemKey) return '';
  const blob = await getCartArtworkBlob(itemKey);
  if (!blob) return '';

  const ext = blob.type === 'image/png' ? 'png' : 'webp';
  const filePath = `orders/${orderId}/item-${itemIndex + 1}-${Date.now()}.${ext}`;

  const { error } = await supabase.storage.from('onepiece-artworks').upload(filePath, blob, {
    contentType: blob.type || 'image/webp',
    upsert: false,
  });

  if (error) return '';
  return filePath;
}

/**
 * Inserts a lightweight text-only order row into Supabase (anon INSERT-only policy).
 * Uploads compressed OnePiece artworks to private Storage bucket when available.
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

  const sanitizedItems = await Promise.all(
    items.map(async (it, idx) => {
      const artworkPath = it.hasUploadedImage ? await uploadOrderArtwork(orderId, idx, it.key) : '';
      return {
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
        artworkPath,
        artworkEdits: it.artworkEdits || '',
        isOnePiece: Boolean(it.isOnePiece),
      };
    })
  );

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

  clearCartArtworks();
  return { saved: true };
}
