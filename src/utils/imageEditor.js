export const DEFAULT_IMAGE_ADJUSTMENTS = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hue: 0,
};

export function buildImageFilterCss(adj = DEFAULT_IMAGE_ADJUSTMENTS) {
  const b = adj.brightness ?? 100;
  const c = adj.contrast ?? 100;
  const s = adj.saturation ?? 100;
  const h = adj.hue ?? 0;
  if (b === 100 && c === 100 && s === 100 && h === 0) return 'none';
  return `brightness(${b}%) contrast(${c}%) saturate(${s}%) hue-rotate(${h}deg)`;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to convert image'));
    reader.readAsDataURL(blob);
  });
}

function detectBorderColor(data, width, height) {
  const samples = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [Math.floor(width / 2), 0],
    [Math.floor(width / 2), height - 1],
  ];
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (const [x, y] of samples) {
    const i = (y * width + x) * 4;
    if (data[i + 3] > 20) {
      rSum += data[i];
      gSum += data[i + 1];
      bSum += data[i + 2];
      count += 1;
    }
  }
  if (!count) return { r: 255, g: 255, b: 255 };
  return {
    r: Math.round(rSum / count),
    g: Math.round(gSum / count),
    b: Math.round(bSum / count),
  };
}

/**
 * Instant edge flood-fill background removal for logos, sketches, and solid backgrounds.
 * Preserves interior artwork colors by only removing connected exterior background pixels.
 */
export async function removeSolidBackgroundQuick(dataUrl, tolerance = 36) {
  const img = await loadImage(dataUrl);
  const maxDim = 1200;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, width, height);

  const imageData = ctx.getImageData(0, 0, width, height);
  const { data } = imageData;
  const bg = detectBorderColor(data, width, height);

  const hardDist = tolerance * 1.6;
  const softDist = hardDist + 24;
  const totalPixels = width * height;
  const visited = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const colorDist = (idx) => {
    const i = idx * 4;
    const dr = data[i] - bg.r;
    const dg = data[i + 1] - bg.g;
    const db = data[i + 2] - bg.b;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const enqueueIfBg = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    const i = idx * 4;
    if (data[i + 3] <= 10) {
      visited[idx] = 1;
      queue[tail++] = idx;
      return;
    }
    const dist = colorDist(idx);
    if (dist <= hardDist) {
      visited[idx] = 1;
      data[i + 3] = 0;
      queue[tail++] = idx;
    } else if (dist <= softDist) {
      visited[idx] = 1;
      const ratio = (dist - hardDist) / (softDist - hardDist);
      data[i + 3] = Math.round(data[i + 3] * ratio);
    }
  };

  for (let x = 0; x < width; x++) {
    enqueueIfBg(x, 0);
    enqueueIfBg(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    enqueueIfBg(0, y);
    enqueueIfBg(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    enqueueIfBg(x + 1, y);
    enqueueIfBg(x - 1, y);
    enqueueIfBg(x, y + 1);
    enqueueIfBg(x, y - 1);
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

/**
 * Client-side AI background removal (lazy-loads @imgly/background-removal only on demand).
 */
export async function removeBackgroundWithAI(dataUrl, onProgress) {
  const { removeBackground } = await import('@imgly/background-removal');
  const blob = await removeBackground(dataUrl, {
    model: 'isnet_quint8',
    proxyToWorker: true,
    output: { format: 'image/png' },
    progress: (key, current, total) => {
      if (onProgress && total > 0) {
        const pct = Math.min(99, Math.round((current / total) * 100));
        onProgress(pct, key);
      }
    },
  });
  return blobToDataUrl(blob);
}

/**
 * Renders the artwork with active Brightness/Contrast/Saturation/Hue adjustments into a PNG data URL.
 */
export async function renderEditedArtworkPng(dataUrl, adjustments = DEFAULT_IMAGE_ADJUSTMENTS) {
  const img = await loadImage(dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  ctx.filter = buildImageFilterCss(adjustments);
  ctx.drawImage(img, 0, 0);
  return canvas.toDataURL('image/png');
}

/**
 * Compresses edited artwork to a lightweight WebP blob (<= 1000px) for Supabase Storage.
 * Preserves alpha transparency cleanly while keeping file sizes small (~60-180 KB).
 */
export async function renderCompressedArtworkBlob(dataUrl, adjustments = DEFAULT_IMAGE_ADJUSTMENTS) {
  const img = await loadImage(dataUrl);
  const maxDim = 1000;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.filter = buildImageFilterCss(adjustments);
  ctx.drawImage(img, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to compress artwork'));
      },
      'image/webp',
      0.86
    );
  });
}
