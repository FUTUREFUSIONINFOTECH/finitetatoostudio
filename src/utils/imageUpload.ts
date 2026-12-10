export interface ProcessedDesignImage {
  dataUrl: string;
  fileName: string;
  width: number;
  height: number;
}

const MAX_RAW_BYTES = 12 * 1024 * 1024;
const MAX_DIMENSION = 560;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Invalid or unsupported image file.'));
    img.src = src;
  });
}

export async function readAndCompressDesignImage(
  file: File
): Promise<ProcessedDesignImage> {
  if (!file.type.startsWith('image/') && !/\.(png|jpe?g|webp|svg)$/i.test(file.name)) {
    throw new Error('Please upload a PNG, JPG, WEBP, or SVG tattoo design image.');
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error('Image file must be under 12 MB.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // Keep lightweight SVGs untouched so crisp vector transparency is preserved
  if (file.type === 'image/svg+xml' && rawDataUrl.length <= 220_000) {
    return {
      dataUrl: rawDataUrl,
      fileName: file.name,
      width: MAX_DIMENSION,
      height: MAX_DIMENSION,
    };
  }

  const img = await loadImageElement(rawDataUrl);
  const srcWidth = img.naturalWidth || MAX_DIMENSION;
  const srcHeight = img.naturalHeight || MAX_DIMENSION;

  const scale = Math.min(1, MAX_DIMENSION / Math.max(srcWidth, srcHeight));
  const targetWidth = Math.max(1, Math.round(srcWidth * scale));
  const targetHeight = Math.max(1, Math.round(srcHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      dataUrl: rawDataUrl,
      fileName: file.name,
      width: srcWidth,
      height: srcHeight,
    };
  }

  ctx.clearRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  // Use PNG first to preserve transparent backgrounds; fall back to WebP if PNG payload is bulky
  let outputUrl = canvas.toDataURL('image/png');
  if (outputUrl.length > 260_000) {
    const webpUrl = canvas.toDataURL('image/webp', 0.86);
    if (webpUrl.startsWith('data:image/webp') && webpUrl.length < outputUrl.length) {
      outputUrl = webpUrl;
    }
  }

  return {
    dataUrl: outputUrl,
    fileName: file.name,
    width: targetWidth,
    height: targetHeight,
  };
}
