"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Download, Loader2, Maximize2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";

/** vietqr.io redirects .png to .svg, and that redirect may not be read by other sites, so ask for the .svg. */
const svg = (src: string) => src.replace(/\.png(?=\?|$)/, ".svg");
/** Only the code, for small pictures. */
const bare = (src: string) => svg(src).replace("-compact2.", "-qr_only.");
/** With the VietQR, napas 247 and bank logos; the amount and names are written larger by the frame. */
const withLogos = (src: string) => svg(src).replace("-compact2.", "-compact.");

/**
 * Photo apps and bank apps do not open an SVG, so the picture is redrawn as a PNG.
 * Phones get the share sheet ("Save Image"), computers a download.
 */
async function saveQr(src: string, fileName: string) {
  const response = await fetch(svg(src));
  if (!response.ok) throw new Error(`QR image ${response.status}`);
  const url = URL.createObjectURL(await response.blob());
  try {
    const image = new window.Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = Math.round((1080 * image.naturalHeight) / image.naturalWidth);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No canvas");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("No PNG"))),
        "image/png",
      ),
    );
    const file = new File([png], `${fileName}.png`, { type: "image/png" });
    if (
      window.matchMedia("(pointer: coarse)").matches &&
      navigator.canShare?.({ files: [file] })
    ) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return; // closed by the person
        // Some phones refuse when the picture took long to load: download it instead.
      }
    }
    const pngUrl = URL.createObjectURL(png);
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(pngUrl), 10_000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function SaveButton({
  src,
  fileName,
  className,
}: {
  src: string;
  fileName: string;
  className?: string;
}) {
  const t = useTranslations("billing.qr");
  const [saving, setSaving] = useState(false);
  return (
    <button
      type="button"
      disabled={saving}
      onClick={async () => {
        setSaving(true);
        try {
          await saveQr(src, fileName);
        } catch {
          toast.error(t("saveError"));
        } finally {
          setSaving(false);
        }
      }}
      className={className}
    >
      {saving ? (
        <Loader2 className="size-4 animate-spin" aria-hidden />
      ) : (
        <Download className="size-4" aria-hidden />
      )}
      {t("save")}
    </button>
  );
}

const ACTION =
  "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md text-sm font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] disabled:opacity-60";

/**
 * Every VietQR code of HeyRoom: the code fills its frame and opens on the whole screen when
 * pressed. `src` is a `compact2` VietQR address; the saved picture keeps its logos and texts.
 */
export function QrFrame({
  src,
  alt,
  fileName,
  headline,
  lines = [],
  thumbnail = false,
  className,
}: {
  src: string;
  alt: string;
  fileName: string;
  /** Amount to pay, under the code. */
  headline?: string;
  /** Who receives it, one short text per line. */
  lines?: Array<string | null | undefined>;
  /** Only the small code, for lists; pressing it still opens the large one. */
  thumbnail?: boolean;
  className?: string;
}) {
  const t = useTranslations("billing.qr");
  const [open, setOpen] = useState(false);
  const details = lines.filter(Boolean);
  const picture = (
    // eslint-disable-next-line @next/next/no-img-element -- remote VietQR image
    <img src={bare(src)} alt={alt} className="aspect-square w-full object-contain" />
  );
  // The whole VietQR picture (its logo above, napas 247 and the bank below) without the white
  // margins: the code itself takes 70% of the picture, so 13% goes on each side.
  const full = (
    <span className="block aspect-[74/100] w-full overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- remote VietQR image */}
      <img src={withLogos(src)} alt={alt} className="ml-[-17.57%] w-[135.14%] max-w-none" />
    </span>
  );

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      {thumbnail ? (
        <DialogPrimitive.Trigger
          aria-label={t("enlarge")}
          className={cn(
            "group relative block size-36 shrink-0 cursor-zoom-in rounded-md border border-slate-200 bg-white p-1.5 transition-colors hover:border-[#123b70]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]",
            className,
          )}
        >
          {picture}
          <span
            aria-hidden
            className="absolute -right-2 -bottom-2 flex size-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#123b70] shadow-sm"
          >
            <Maximize2 className="size-4" />
          </span>
        </DialogPrimitive.Trigger>
      ) : (
        <div
          className={cn(
            "mx-auto flex w-full max-w-[22rem] flex-col items-center rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4",
            className,
          )}
        >
          <DialogPrimitive.Trigger
            aria-label={t("enlarge")}
            className="block w-full cursor-zoom-in rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
          >
            {full}
          </DialogPrimitive.Trigger>
          {headline && (
            <p className="mt-3 text-2xl font-bold text-[#123b70] tabular-nums">{headline}</p>
          )}
          {details.map((line) => (
            <p key={line} className="mt-0.5 text-center text-sm break-words text-slate-600">
              {line}
            </p>
          ))}
          <div className="mt-4 flex w-full gap-2">
            <DialogPrimitive.Trigger
              className={cn(
                ACTION,
                "border border-slate-200 text-slate-700 hover:bg-slate-50",
              )}
            >
              <Maximize2 className="size-4" aria-hidden /> {t("enlargeShort")}
            </DialogPrimitive.Trigger>
            <SaveButton
              src={src}
              fileName={fileName}
              className={cn(ACTION, "bg-[#123b70] text-white hover:bg-[#0d2f5b]")}
            />
          </div>
        </div>
      )}

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="data-[state=open]:animate-in data-[state=open]:fade-in fixed inset-0 z-[80] bg-slate-900/70 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="data-[state=open]:animate-in data-[state=open]:fade-in fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-y-auto bg-white px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] outline-none motion-reduce:animate-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[96dvh] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl sm:px-10 sm:py-6 sm:shadow-2xl"
        >
          <DialogPrimitive.Title className="sr-only">{alt}</DialogPrimitive.Title>
          <DialogPrimitive.Close
            aria-label={t("close")}
            className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-3 flex size-11 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#123b70] sm:top-3"
          >
            <X className="size-6" aria-hidden />
          </DialogPrimitive.Close>
          {/* As large as the screen allows, with room left for the amount and the button. */}
          <div className="w-[min(100%,calc((100dvh-17rem)*0.74))] sm:w-[min(34rem,calc((96dvh-14rem)*0.74),80vw)]">
            {full}
          </div>
          {headline && (
            <p className="mt-4 text-3xl font-bold text-[#123b70] tabular-nums">{headline}</p>
          )}
          {details.map((line) => (
            <p key={line} className="mt-1 text-center text-base break-words text-slate-600">
              {line}
            </p>
          ))}
          <SaveButton
            src={src}
            fileName={fileName}
            className={cn(
              ACTION,
              "mt-5 w-full max-w-xs flex-none bg-[#123b70] text-white hover:bg-[#0d2f5b]",
            )}
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
