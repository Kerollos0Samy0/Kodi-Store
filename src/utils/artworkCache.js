// In-memory store for compressed OnePiece artwork blobs so localStorage stays lightweight.
const artworkStore = new Map();

export function setCartArtwork(itemKey, blobPromiseOrBlob) {
  if (!itemKey || !blobPromiseOrBlob) return;
  artworkStore.set(itemKey, blobPromiseOrBlob);
}

export async function getCartArtworkBlob(itemKey) {
  const entry = artworkStore.get(itemKey);
  if (!entry) return null;
  try {
    return await entry;
  } catch {
    return null;
  }
}

export function clearCartArtworks() {
  artworkStore.clear();
}
