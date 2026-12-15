const DB_NAME = 'kodi_artworks_db';
const STORE_NAME = 'artworks';
const memoryFallback = new Map();

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(key, blob) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // fallback to memoryFallback only
  }
}

async function idbGet(key) {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbDelete(key) {
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch {
    // ignore
  }
}

async function idbClear() {
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch {
    // ignore
  }
}

export function setCartArtwork(itemKey, blobPromiseOrBlob) {
  if (!itemKey || !blobPromiseOrBlob) return;
  const promise = Promise.resolve(blobPromiseOrBlob).then(async (blob) => {
    if (blob) await idbPut(itemKey, blob);
    return blob;
  });
  memoryFallback.set(itemKey, promise);
}

export async function getCartArtworkBlob(itemKey) {
  if (!itemKey) return null;
  const mem = memoryFallback.get(itemKey);
  if (mem) {
    try {
      const resolved = await mem;
      if (resolved) return resolved;
    } catch {
      // fall through to IndexedDB
    }
  }
  return idbGet(itemKey);
}

export function deleteCartArtwork(itemKey) {
  if (!itemKey) return;
  memoryFallback.delete(itemKey);
  void idbDelete(itemKey);
}

export function clearCartArtworks() {
  memoryFallback.clear();
  void idbClear();
}
