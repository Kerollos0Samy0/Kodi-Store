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

let clientPromise = null;

async function getSupabaseClient() {
  if (!isConfigured) return null;
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(supabaseUrl, supabaseKey)
    );
  }
  return clientPromise;
}

export function isSupabaseOrdersEnabled() {
  return isConfigured;
}

/**
 * Converts Eastern Arabic digits to Western digits and validates Egyptian mobile numbers.
 */
export function normalizeEgyptPhone(rawPhone) {
  const easternMap = {
    '٠': '0',
    '١': '1',
    '٢': '2',
    '٣': '3',
    '٤': '4',
    '٥': '5',
    '٦': '6',
    '٧': '7',
    '٨': '8',
    '٩': '9',
  };
  const normalized = String(rawPhone || '')
    .replace(/[٠-٩]/g, (ch) => easternMap[ch] || ch)
    .replace(/[^\d+]/g, '');
  const digitsOnly = normalized.replace(/\D/g, '');
  const valid = /^(20|0)?1[0125]\d{8}$/.test(digitsOnly);
  if (!valid) return { valid: false, formatted: rawPhone?.trim() || '' };

  let local = digitsOnly;
  if (local.startsWith('20')) local = `0${local.slice(2)}`;
  else if (!local.startsWith('0')) local = `0${local}`;
  return { valid: true, formatted: local };
}

export async function fetchOnePieceMonthlySlots(defaultTotal = 15) {
  const supabase = await getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.rpc('get_onepiece_monthly_slots', { p_total: defaultTotal });
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

async function uploadOrderArtwork(supabase, orderId, itemIndex, itemKey) {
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
 * Uploads compressed OnePiece artworks from IndexedDB to private Storage bucket.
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
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return { saved: false, reason: 'not_configured' };
  }

  const sanitizedItems = await Promise.all(
    items.map(async (it, idx) => {
      const artworkPath = it.hasUploadedImage ? await uploadOrderArtwork(supabase, orderId, idx, it.key) : '';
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
