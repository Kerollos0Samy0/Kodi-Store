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

const VISITOR_ID_KEY = 'kodi_visitor_id_v1';
const SESSION_ID_KEY = 'kodi_session_id_v1';
const VISIT_LOGGED_KEY = 'kodi_visit_logged_v1';

function makeToken() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `kodi-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function getOrCreateStorageId(storage, key) {
  try {
    const existing = storage.getItem(key);
    if (existing && existing.length >= 8) return existing.slice(0, 64);
    const created = makeToken().slice(0, 64);
    storage.setItem(key, created);
    return created;
  } catch {
    return makeToken().slice(0, 64);
  }
}

function detectVisitSource() {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = (params.get('utm_source') || '').trim().toLowerCase();
    if (utm) {
      if (utm === 'ig' || utm.includes('insta')) return 'instagram';
      if (utm === 'fb' || utm.includes('face')) return 'facebook';
      if (utm === 'tt' || utm.includes('tik')) return 'tiktok';
      if (utm === 'wa' || utm.includes('whats')) return 'whatsapp';
      return utm.slice(0, 40);
    }
    if (params.has('ttclid')) return 'tiktok';
    if (params.has('fbclid')) return 'facebook';
    if (params.has('gclid')) return 'google';

    const ref = document.referrer?.trim();
    if (!ref) return 'direct';
    const host = new URL(ref).hostname.toLowerCase().replace(/^www\./, '');
    if (!host || host === window.location.hostname.toLowerCase()) return 'direct';
    if (host.includes('instagram')) return 'instagram';
    if (host.includes('tiktok')) return 'tiktok';
    if (host.includes('facebook') || host === 'fb.com') return 'facebook';
    if (host.includes('whatsapp') || host === 'wa.me') return 'whatsapp';
    if (host.includes('google.')) return 'google';
    return host.slice(0, 40);
  } catch {
    return 'direct';
  }
}

function detectDeviceType() {
  if (typeof window === 'undefined') return 'mobile';
  const w = window.innerWidth;
  if (w <= 640) return 'mobile';
  if (w <= 1024) return 'tablet';
  return 'desktop';
}

/**
 * Logs one lightweight anonymous visit per browser session into Supabase (best-effort).
 */
export async function trackStoreVisit() {
  if (!isConfigured || typeof window === 'undefined') return;
  try {
    if (window.sessionStorage.getItem(VISIT_LOGGED_KEY) === '1') return;
  } catch {
    // proceed cleanly if sessionStorage is unavailable
  }

  const supabase = await getSupabaseClient();
  if (!supabase) return;

  const sessionId = getOrCreateStorageId(window.sessionStorage, SESSION_ID_KEY);
  const visitorId = getOrCreateStorageId(window.localStorage, VISITOR_ID_KEY);
  const source = detectVisitSource();
  const device = detectDeviceType();
  const landingPath = (window.location.pathname || '/').slice(0, 120);

  try {
    const { error } = await supabase.from('store_visits').insert({
      session_id: sessionId,
      visitor_id: visitorId,
      source,
      device,
      landing_path: landingPath,
    });
    if (!error || error.code === '23505') {
      try {
        window.sessionStorage.setItem(VISIT_LOGGED_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
    }
  } catch {
    // silently ignore visit tracking failures so storefront UX is never affected
  }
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
