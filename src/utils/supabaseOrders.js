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
const VISIT_ACTIVE_MS_KEY = 'kodi_visit_active_ms_v1';
const VISIT_FLUSHED_SEC_KEY = 'kodi_visit_flushed_sec_v1';
const MAX_VISIT_SECONDS = 14400;

let activeVisitInsertPromise = null;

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
    if (ref) {
      const refLower = ref.toLowerCase();
      if (refLower.includes('whatsapp') || refLower.includes('wa.me')) return 'whatsapp';
      if (refLower.includes('instagram')) return 'instagram';
      if (refLower.includes('tiktok')) return 'tiktok';

      const host = new URL(ref).hostname.toLowerCase().replace(/^www\./, '');
      if (host && host !== window.location.hostname.toLowerCase()) {
        if (host.includes('facebook') || host === 'fb.com') return 'facebook';
        if (host.includes('google.')) return 'google';
        return host.slice(0, 40);
      }
    }

    const ua = (navigator.userAgent || '').toLowerCase();
    if (ua.includes('whatsapp')) return 'whatsapp';
    if (ua.includes('instagram')) return 'instagram';
    if (ua.includes('tiktok') || ua.includes('bytedancewebview') || ua.includes('musical_ly')) {
      return 'tiktok';
    }
    if (ua.includes('fban') || ua.includes('fbav') || ua.includes('fb_iab') || ua.includes('fb4a')) {
      return 'facebook';
    }

    return 'direct';
  } catch {
    return 'direct';
  }
}

function detectDeviceType() {
  if (typeof window === 'undefined') return 'mobile';
  const ua = (navigator.userAgent || '').toLowerCase();
  const w = window.innerWidth || 0;
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android|iemobile|opera mini|blackberry/i.test(ua)) return 'mobile';
  if (w > 0 && w <= 640) return 'mobile';
  if (w > 0 && w <= 1024) return 'tablet';
  return 'desktop';
}

function readSessionNumber(key) {
  try {
    const raw = Number(window.sessionStorage.getItem(key));
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  } catch {
    return 0;
  }
}

function writeSessionNumber(key, value) {
  try {
    window.sessionStorage.setItem(key, String(value));
  } catch {
    // ignore storage restrictions
  }
}

function isVisitAlreadyLogged() {
  try {
    return window.sessionStorage.getItem(VISIT_LOGGED_KEY) === '1';
  } catch {
    return false;
  }
}

function postVisitDurationKeepalive(sessionId, seconds) {
  if (!isConfigured || !sessionId || seconds < 1) return;
  try {
    fetch(`${supabaseUrl}/rest/v1/rpc/update_store_visit_duration`, {
      method: 'POST',
      keepalive: true,
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_session_id: sessionId,
        p_seconds: seconds,
      }),
    }).catch(() => {
      // ignore unload network abort
    });
  } catch {
    // ignore background telemetry failures
  }
}

/**
 * Logs one lightweight anonymous visit per browser session into Supabase and
 * tracks active time on site cleanly with keepalive flushes.
 * Returns a synchronous cleanup callback for React useEffect unmount.
 */
export function trackStoreVisit() {
  if (!isConfigured || typeof window === 'undefined') return undefined;

  const sessionId = getOrCreateStorageId(window.sessionStorage, SESSION_ID_KEY);
  const visitorId = getOrCreateStorageId(window.localStorage, VISITOR_ID_KEY);

  if (!isVisitAlreadyLogged() && !activeVisitInsertPromise) {
    const source = detectVisitSource();
    const device = detectDeviceType();
    const landingPath = (window.location.pathname || '/').slice(0, 120);

    activeVisitInsertPromise = (async () => {
      try {
        const supabase = await getSupabaseClient();
        if (!supabase) return;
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
      } finally {
        activeVisitInsertPromise = null;
      }
    })();
  }

  let accumulatedMs = Math.min(MAX_VISIT_SECONDS * 1000, readSessionNumber(VISIT_ACTIVE_MS_KEY));
  let lastFlushedSec = readSessionNumber(VISIT_FLUSHED_SEC_KEY);
  let visibleSince = document.visibilityState !== 'hidden' ? Date.now() : null;

  const commitElapsed = () => {
    if (visibleSince !== null) {
      const now = Date.now();
      accumulatedMs = Math.min(
        MAX_VISIT_SECONDS * 1000,
        accumulatedMs + Math.max(0, now - visibleSince)
      );
      visibleSince = document.visibilityState !== 'hidden' ? now : null;
      writeSessionNumber(VISIT_ACTIVE_MS_KEY, accumulatedMs);
    }
  };

  const flushDuration = (force = false) => {
    commitElapsed();
    const seconds = Math.min(MAX_VISIT_SECONDS, Math.floor(accumulatedMs / 1000));
    if (seconds < 1) return;
    if (!force && seconds - lastFlushedSec < 5) return;
    if (force && seconds <= lastFlushedSec) return;

    const send = () => {
      lastFlushedSec = seconds;
      writeSessionNumber(VISIT_FLUSHED_SEC_KEY, lastFlushedSec);
      postVisitDurationKeepalive(sessionId, seconds);
    };

    if (!isVisitAlreadyLogged() && activeVisitInsertPromise) {
      activeVisitInsertPromise.then(() => {
        if (isVisitAlreadyLogged()) send();
      });
      return;
    }

    if (isVisitAlreadyLogged()) {
      send();
    }
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      flushDuration(true);
    } else {
      visibleSince = Date.now();
    }
  };

  const handlePageHide = () => {
    flushDuration(true);
  };

  const intervalId = window.setInterval(() => flushDuration(false), 15000);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pagehide', handlePageHide);

  return () => {
    commitElapsed();
    window.clearInterval(intervalId);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('pagehide', handlePageHide);
  };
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
