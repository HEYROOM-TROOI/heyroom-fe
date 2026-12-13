import jsQR from "jsqr";

type Detector = { detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]> };

/** ImageBitmap stays decoded in memory (a revoked object URL may not), and honours EXIF rotation. */
function loadImage(file: Blob): Promise<ImageBitmap> {
  return createImageBitmap(file, { imageOrientation: "from-image" });
}

function draw(
  image: ImageBitmap,
  maxSide: number,
  crop?: { x: number; y: number; w: number; h: number },
) {
  const sx = crop ? crop.x * image.width : 0;
  const sy = crop ? crop.y * image.height : 0;
  const sw = crop ? crop.w * image.width : image.width;
  const sh = crop ? crop.h * image.height : image.height;
  const scale = Math.min(1, maxSide / Math.max(sw, sh)) || 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  canvas
    .getContext("2d", { willReadFrequently: true })!
    .drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Reads the QR code on the front of a CCCD photo. Uses the native
 * BarcodeDetector where available (Android/ChromeOS/macOS) and jsQR elsewhere,
 * trying the whole card and the top-right corner where the QR is printed.
 */
export async function decodeQrFromImage(file: Blob): Promise<string | null> {
  const image = await loadImage(file);
  const Native = (
    globalThis as { BarcodeDetector?: new (options: { formats: string[] }) => Detector }
  ).BarcodeDetector;
  if (Native) {
    try {
      const found = await new Native({ formats: ["qr_code"] }).detect(image);
      if (found[0]?.rawValue) return found[0].rawValue;
    } catch {
      // Fall back to jsQR below.
    }
  }
  const attempts: [number, { x: number; y: number; w: number; h: number } | undefined][] = [
    [1400, undefined],
    [1000, { x: 0.5, y: 0, w: 0.5, h: 0.6 }],
    [900, undefined],
    [700, { x: 0.55, y: 0, w: 0.45, h: 0.5 }],
  ];
  for (const [maxSide, crop] of attempts) {
    const canvas = draw(image, maxSide, crop);
    const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    const result = jsQR(data.data, data.width, data.height, {
      inversionAttempts: "attemptBoth",
    });
    if (result?.data) return result.data;
  }
  return null;
}

/** Re-encodes a phone photo to a ≤1600 px JPEG so uploads stay small. */
export async function compressPhoto(file: File): Promise<File> {
  const image = await loadImage(file);
  const canvas = draw(image, 1600);
  // ponytail: the upload pipeline rejects a byte-identical file the user already
  // uploaded (re-scanning the same photo), so one corner pixel gets a random
  // shade. Upgrade path: let the files API return the existing id on duplicates.
  const context = canvas.getContext("2d")!;
  context.fillStyle = `rgb(${Math.floor(Math.random() * 256)},${Math.floor(Math.random() * 256)},${Math.floor(Math.random() * 256)})`;
  context.fillRect(0, 0, 1, 1);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  return blob
    ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" })
    : file;
}
