/** Where the photo sits behind the avatar circle. `x` and `y` are measured in circle diameters, from the centre. */
export interface AvatarCrop {
  zoom: number;
  x: number;
  y: number;
}

export const MAX_ZOOM = 4;

interface Size {
  width: number;
  height: number;
}

/** Photo size in circle diameters: at zoom 1 the short side exactly fills the circle. */
export function photoScale({ width, height }: Size, zoom: number): Size {
  const short = Math.min(width, height);
  return { width: (width / short) * zoom, height: (height / short) * zoom };
}

/** Keeps the zoom in range and the circle fully covered by the photo. */
export function clampCrop(crop: AvatarCrop, size: Size): AvatarCrop {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, crop.zoom));
  const photo = photoScale(size, zoom);
  const clamp = (value: number, side: number) => {
    const limit = (side - 1) / 2;
    return Math.min(limit, Math.max(-limit, value));
  };
  return { zoom, x: clamp(crop.x, photo.width), y: clamp(crop.y, photo.height) };
}

/** The square of the original photo, in pixels, that ends up in the circle. */
export function cropSquare({ zoom, x, y }: AvatarCrop, { width, height }: Size) {
  const side = Math.min(width, height) / zoom;
  return { x: width / 2 - x * side - side / 2, y: height / 2 - y * side - side / 2, side };
}
