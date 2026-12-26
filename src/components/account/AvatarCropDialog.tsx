"use client";

import { useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import {
  MAX_ZOOM,
  clampCrop,
  cropSquare,
  photoScale,
  type AvatarCrop,
} from "@/lib/utils/avatar-crop";
import { toast } from "@/lib/utils/toast";

const OUTPUT_SIZE = 512;
const KEY_STEP = 0.02;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

/** Drag and zoom a photo behind a circle, then hand back the square the circle covers. */
export function AvatarCropDialog({
  src,
  onCancel,
  onDone,
}: {
  src: string;
  onCancel: () => void;
  onDone: (file: File) => void;
}) {
  const t = useTranslations("account.profile.avatarCrop");
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [crop, setCrop] = useState<AvatarCrop>({ zoom: 1, x: 0, y: 0 });
  const [working, setWorking] = useState(false);

  const pan = (dx: number, dy: number) =>
    size && setCrop((c) => clampCrop({ ...c, x: c.x + dx, y: c.y + dy }, size));

  // React listens to wheel passively, so the page (or browser zoom) would move along with the photo.
  useEffect(() => {
    const element = stage.current;
    if (!element || !size) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setCrop((c) => zoomTo(c, c.zoom * Math.exp(-event.deltaY * 0.0015), size));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [size]);

  const onPointerMove = (event: React.PointerEvent) => {
    const active = pointers.current;
    const before = active.get(event.pointerId);
    if (!before || !frame.current || !size) return;
    const now = { x: event.clientX, y: event.clientY };
    active.set(event.pointerId, now);
    const other = [...active].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const distance = (point: typeof now) =>
        Math.max(1, Math.hypot(point.x - other.x, point.y - other.y));
      const ratio = distance(now) / distance(before);
      setCrop((c) => zoomTo(c, c.zoom * ratio, size));
      return;
    }
    const diameter = frame.current.clientWidth;
    pan((now.x - before.x) / diameter, (now.y - before.y) / diameter);
  };

  const releasePointer = (event: React.PointerEvent) =>
    pointers.current.delete(event.pointerId);

  const finish = async () => {
    if (!photo.current || !size) return;
    setWorking(true);
    try {
      const square = cropSquare(crop, size);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = Math.max(
        1,
        Math.min(OUTPUT_SIZE, Math.round(square.side)),
      );
      const context = canvas.getContext("2d");
      if (!context) throw new Error("canvas unavailable");
      // JPEG has no transparency: see-through PNG areas become white, not black.
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingQuality = "high";
      context.drawImage(
        photo.current,
        square.x,
        square.y,
        square.side,
        square.side,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92),
      );
      if (!blob) throw new Error("canvas export failed");
      onDone(new File([blob], "avatar.jpg", { type: "image/jpeg" }));
    } catch {
      toast.error(t("failed"));
      setWorking(false);
    }
  };

  const shown = size && photoScale(size, crop.zoom);

  return (
    <FormDialog
      title={t("title")}
      description={t("description")}
      onClose={onCancel}
      footer={
        <>
          <Button type="button" variant="outline" className="rounded-md" onClick={onCancel}>
            {t("cancel")}
          </Button>
          <Button
            type="button"
            className="rounded-md"
            disabled={!size}
            loading={working}
            onClick={() => void finish()}
          >
            {t("apply")}
          </Button>
        </>
      }
    >
      <div
        ref={stage}
        role="group"
        tabIndex={0}
        aria-label={t("stageLabel")}
        className="relative mx-auto aspect-square w-full max-w-80 cursor-grab touch-none overflow-hidden rounded-md bg-slate-800 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] active:cursor-grabbing"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        }}
        onPointerMove={onPointerMove}
        onPointerUp={releasePointer}
        onPointerCancel={releasePointer}
        onKeyDown={(event) => {
          const step = ARROWS[event.key];
          if (!step) return;
          event.preventDefault();
          pan(...step);
        }}
      >
        <div ref={frame} className="absolute inset-[7%]">
          <img
            ref={photo}
            src={src}
            alt=""
            draggable={false}
            onLoad={(event) =>
              setSize({
                width: event.currentTarget.naturalWidth,
                height: event.currentTarget.naturalHeight,
              })
            }
            onError={() => {
              toast.error(t("unreadable"));
              onCancel();
            }}
            className="absolute max-w-none -translate-x-1/2 -translate-y-1/2"
            style={
              shown
                ? {
                    width: `${shown.width * 100}%`,
                    height: `${shown.height * 100}%`,
                    left: `${50 + crop.x * 100}%`,
                    top: `${50 + crop.y * 100}%`,
                  }
                : { opacity: 0 }
            }
          />
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
            style={{ boxShadow: "0 0 0 2px #fff, 0 0 0 999px rgb(15 23 42 / 0.6)" }}
          >
            <CropGrid />
          </div>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-80 items-center gap-3 text-slate-500">
        <ZoomOut className="size-4 shrink-0" aria-hidden />
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={crop.zoom}
          disabled={!size}
          onChange={(event) => {
            const zoom = Number(event.target.value);
            if (size) setCrop((c) => zoomTo(c, zoom, size));
          }}
          aria-label={t("zoom")}
          aria-valuetext={`${Math.round(crop.zoom * 100)}%`}
          className="h-11 w-full cursor-pointer accent-[#123b70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
        />
        <ZoomIn className="size-4 shrink-0" aria-hidden />
      </div>
    </FormDialog>
  );
}

/** Zooms around the middle of the circle, so the face being framed stays put. */
function zoomTo(crop: AvatarCrop, zoom: number, size: { width: number; height: number }) {
  const next = Math.min(MAX_ZOOM, Math.max(1, zoom));
  const ratio = next / crop.zoom;
  return clampCrop({ zoom: next, x: crop.x * ratio, y: crop.y * ratio }, size);
}

/** 9×9 guide lines; every third line is stronger so the middle block is easy to find. */
function CropGrid() {
  return (
    <svg
      viewBox="0 0 9 9"
      className="size-full"
      style={{ filter: "drop-shadow(0 0 1px rgb(0 0 0 / 0.5))" }}
      aria-hidden
    >
      {[1, 2, 3, 4, 5, 6, 7, 8].map((line) => (
        <path
          key={line}
          d={`M${line} 0V9M0 ${line}H9`}
          stroke="#fff"
          strokeWidth={1}
          strokeOpacity={line % 3 === 0 ? 0.75 : 0.28}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
