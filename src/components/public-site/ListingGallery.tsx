"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Expand, Play, X } from "lucide-react";
import { publicListingMediaUrl, type PublicListingMedia } from "@/lib/api/public-marketplace";
import { cn } from "@/lib/utils";

const TILES = 4;
const SWIPE_PX = 50;
const isVideo = (media: PublicListingMedia) => media.mime_type.startsWith("video/");

/** Cover plus three tiles; pressing a photo opens every photo and video of the listing full screen. */
export function ListingGallery({
  media,
  title,
}: {
  media: PublicListingMedia[];
  title: string;
}) {
  const t = useTranslations("public.listingDetail");
  const [openAt, setOpenAt] = useState<number | null>(null);
  const ordered = [...media].sort((a, b) => Number(b.is_cover) - Number(a.is_cover));
  const tiles = ordered.slice(0, TILES);
  const hidden = ordered.length - tiles.length;
  const firstVideo = ordered.findIndex(isVideo);
  const alt = (index: number) =>
    index === 0 ? t("coverAlt", { title }) : t("imageIndexAlt", { index: index + 1, title });
  const videoAlt = (index: number) =>
    index === 0 ? t("videoAlt", { title }) : t("videoIndexAlt", { index: index + 1, title });

  const tile = (item: PublicListingMedia, index: number) => {
    const more = hidden > 0 && index === tiles.length - 1;
    return (
      <div
        key={item.id}
        className={cn(
          "relative overflow-hidden bg-[#e9e2d6]",
          index === 0 ? "min-h-[280px] md:min-h-[430px]" : "min-h-24 md:min-h-0",
        )}
      >
        {isVideo(item) ? (
          <video
            src={publicListingMediaUrl(item.url)}
            controls
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
            aria-label={videoAlt(index)}
          />
        ) : (
          <Image
            src={publicListingMediaUrl(item.url)}
            alt={alt(index)}
            fill
            unoptimized
            priority={index === 0}
            sizes={
              index === 0 ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 768px) 40vw, 33vw"
            }
            className="object-cover"
          />
        )}
        {/* A video keeps its own controls, except when the tile also stands for the hidden ones. */}
        {(more || !isVideo(item)) && (
          <button
            type="button"
            onClick={() => setOpenAt(index)}
            aria-label={
              more
                ? t("viewAllMedia", { count: ordered.length })
                : t("enlargeMedia", { index: index + 1, count: ordered.length })
            }
            className={cn(
              "group absolute inset-0 flex cursor-zoom-in items-center justify-center focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white",
              more ? "bg-black/45 text-2xl font-semibold text-white" : "hover:bg-black/10",
            )}
          >
            {more ? (
              `+${hidden}`
            ) : (
              <Expand
                aria-hidden
                className="absolute right-3 bottom-3 size-8 rounded-full bg-black/50 p-2 text-white opacity-80 group-hover:opacity-100"
              />
            )}
          </button>
        )}
        {/* Videos come after the photos, often behind "+N": the cover says there is one. */}
        {index === 0 && firstVideo > 0 && (
          <button
            type="button"
            onClick={() => setOpenAt(firstVideo)}
            className="absolute bottom-3 left-3 inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-slate-900 shadow-md hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Play className="size-4 fill-current" aria-hidden />
            {t("watchVideo")}
          </button>
        )}
      </div>
    );
  };

  return (
    <section aria-label={t("mediaAria")} className="mt-6">
      <div className={cn("grid gap-2", tiles.length > 1 && "md:grid-cols-[1.6fr_1fr]")}>
        {tile(tiles[0], 0)}
        {tiles.length > 1 && (
          <div
            className={cn(
              "grid gap-2 sm:grid-cols-3 md:auto-rows-fr md:grid-cols-1",
              tiles.length === 4 ? "grid-cols-3" : "grid-cols-2",
            )}
          >
            {tiles.slice(1).map((item, index) => tile(item, index + 1))}
          </div>
        )}
      </div>
      {openAt !== null && (
        <Lightbox
          media={ordered}
          index={openAt}
          onIndexChange={setOpenAt}
          onClose={() => setOpenAt(null)}
          label={isVideo(ordered[openAt]) ? videoAlt(openAt) : alt(openAt)}
        />
      )}
    </section>
  );
}

const CONTROL =
  "absolute z-10 flex size-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-white";

function Lightbox({
  media,
  index,
  onIndexChange,
  onClose,
  label,
}: {
  media: PublicListingMedia[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  label: string;
}) {
  const t = useTranslations("public.listingDetail");
  const touchX = useRef<number | null>(null);
  // Radix gives the focus back to a Dialog.Trigger only; here the pressed tile is the trigger.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);
  const item = media[index];
  const many = media.length > 1;
  const move = (step: number) => onIndexChange((index + step + media.length) % media.length);

  return (
    <DialogPrimitive.Root open onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-black/90" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[80] outline-none"
          onCloseAutoFocus={() => opener?.focus()}
          onKeyDown={(event) => {
            // Arrow keys on a focused video seek inside it.
            if (!many || event.target instanceof HTMLVideoElement) return;
            if (event.key === "ArrowLeft") move(-1);
            if (event.key === "ArrowRight") move(1);
          }}
          onTouchStart={(event) => {
            // Two fingers zoom the photo: that is not a swipe.
            touchX.current = event.touches.length === 1 ? event.touches[0].clientX : null;
          }}
          onTouchEnd={(event) => {
            if (touchX.current === null || !many) return;
            const moved = event.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(moved) > SWIPE_PX) move(moved < 0 ? 1 : -1);
          }}
        >
          <DialogPrimitive.Title className="sr-only">{label}</DialogPrimitive.Title>
          {/* Pressing beside the photo closes; the photo itself does not. */}
          <div
            className="absolute inset-0 flex items-center justify-center px-2 py-16 sm:px-20"
            onClick={(event) => event.target === event.currentTarget && onClose()}
          >
            {isVideo(item) ? (
              <video
                key={item.id}
                src={publicListingMediaUrl(item.url)}
                controls
                autoPlay
                className="max-h-full max-w-full"
                aria-label={label}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- original file at its own proportions
              <img
                key={item.id}
                src={publicListingMediaUrl(item.url)}
                alt={label}
                className="max-h-full min-h-[50dvh] max-w-full object-contain"
              />
            )}
          </div>
          <p
            aria-live="polite"
            className="absolute top-[calc(1.25rem+env(safe-area-inset-top))] left-5 text-sm font-medium text-white tabular-nums"
          >
            {index + 1} / {media.length}
          </p>
          <DialogPrimitive.Close
            className={cn(CONTROL, "top-[calc(0.75rem+env(safe-area-inset-top))] right-3")}
          >
            <X className="size-5" aria-hidden />
            <span className="sr-only">{t("closeMedia")}</span>
          </DialogPrimitive.Close>
          {many && (
            <>
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label={t("previousMedia")}
                className={cn(
                  CONTROL,
                  "bottom-3 left-3 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2",
                )}
              >
                <ChevronLeft className="size-6" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label={t("nextMedia")}
                className={cn(
                  CONTROL,
                  "right-3 bottom-3 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2",
                )}
              >
                <ChevronRight className="size-6" aria-hidden />
              </button>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
