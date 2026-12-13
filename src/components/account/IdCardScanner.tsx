"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Camera,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ScanLine,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseCccdQr, type CccdData } from "@/lib/identity/cccd";
import { decodeQrFromImage } from "@/lib/identity/decode-qr";
import { cn } from "@/lib/utils";

type Side = "front" | "back";

/**
 * Guided CCCD capture (front, then back). On phones the file input opens the
 * rear camera; on desktop it picks a photo. The front QR fills the legal
 * profile automatically; the manual form stays available as a fallback.
 */
export function IdCardScanner({
  onComplete,
  onCancel,
}: {
  onComplete: (result: { front: File; back: File; data: CccdData | null }) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("account.legal.scan");
  const [step, setStep] = useState<"intro" | Side>("intro");
  const [photos, setPhotos] = useState<Partial<Record<Side, File>>>({});
  const [data, setData] = useState<CccdData | null>(null);
  const [decoding, setDecoding] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const preview = usePreview(step === "intro" ? undefined : photos[step]);

  const capture = async (file: File | undefined) => {
    if (!file || step === "intro") return;
    setPhotos((current) => ({ ...current, [step]: file }));
    if (step !== "front") return;
    setDecoding(true);
    setQrFailed(false);
    try {
      const parsed = parseCccdQr((await decodeQrFromImage(file)) ?? "");
      setData(parsed);
      setQrFailed(!parsed);
    } catch {
      setQrFailed(true);
    } finally {
      setDecoding(false);
    }
  };

  if (step === "intro")
    return (
      <div className="rounded-2xl border border-[#dbe6f5] bg-[#f5f8fc] p-5 sm:p-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative flex size-24 items-center justify-center rounded-2xl bg-white shadow-sm">
            {[
              "top-2 left-2 border-t-2 border-l-2",
              "top-2 right-2 border-t-2 border-r-2",
              "bottom-2 left-2 border-b-2 border-l-2",
              "right-2 bottom-2 border-r-2 border-b-2",
            ].map((corner) => (
              <span
                key={corner}
                aria-hidden
                className={`absolute size-4 rounded-sm border-[#123b70] ${corner}`}
              />
            ))}
            <CheckCircle2 className="size-9 text-emerald-500" aria-hidden />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900">{t("introTitle")}</h3>
        </div>
        <ul className="mx-auto mt-4 max-w-md space-y-2 text-sm text-slate-700">
          {[t("tip1"), t("tip2"), t("tip3")].map((tip) => (
            <li key={tip} className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#123b70]" aria-hidden />{" "}
              {tip}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-col-reverse justify-center gap-2 sm:flex-row">
          <Button variant="outline" className="rounded-full" onClick={onCancel}>
            {t("manual")}
          </Button>
          <Button
            className="rounded-full"
            onClick={() => setStep("front")}
            leftIcon={<ScanLine className="size-4" />}
          >
            {t("start")}
          </Button>
        </div>
      </div>
    );

  const photo = photos[step];
  const canContinue = Boolean(photo) && !decoding;
  return (
    <div className="overflow-hidden rounded-2xl bg-slate-950 text-white">
      <div className="flex items-center justify-between px-5 pt-5 text-xs text-slate-400">
        <span>{t("stepOf", { step: step === "front" ? 1 : 2 })}</span>
        <button
          type="button"
          onClick={onCancel}
          className="font-semibold text-slate-300 hover:text-white"
        >
          {t("manual")}
        </button>
      </div>
      <div className="px-5 pt-3 text-center">
        <h3 className="text-lg font-semibold">
          {t(step === "front" ? "frontTitle" : "backTitle")}
        </h3>
        <p className="mt-1 text-sm text-slate-300">{t("frameHint")}</p>
      </div>
      <div className="px-5 py-6">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="relative mx-auto flex aspect-[1.586] w-full max-w-md items-center justify-center overflow-hidden rounded-xl bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          aria-label={t(step === "front" ? "captureFront" : "captureBack")}
        >
          {preview ? (
            <img
              src={preview}
              alt={t(step === "front" ? "frontAlt" : "backAlt")}
              className="size-full object-cover"
            />
          ) : (
            <span className="flex flex-col items-center gap-2 text-sm text-slate-300">
              <Camera className="size-8" aria-hidden />
              {t(step === "front" ? "captureFront" : "captureBack")}
            </span>
          )}
          {[
            "top-3 left-3 border-t-[3px] border-l-[3px]",
            "top-3 right-3 border-t-[3px] border-r-[3px]",
            "bottom-3 left-3 border-b-[3px] border-l-[3px]",
            "right-3 bottom-3 border-r-[3px] border-b-[3px]",
          ].map((corner) => (
            <span
              key={corner}
              aria-hidden
              className={`absolute size-7 rounded-md border-sky-400 ${corner}`}
            />
          ))}
        </button>
        <input
          ref={input}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(event) => {
            void capture(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        {step === "front" && photo && (
          <p
            role="status"
            className={cn(
              "mx-auto mt-4 flex max-w-md items-start gap-2 rounded-lg px-3 py-2 text-sm",
              decoding
                ? "bg-white/10 text-slate-200"
                : data
                  ? "bg-emerald-500/15 text-emerald-200"
                  : "bg-amber-500/15 text-amber-200",
            )}
          >
            {decoding ? (
              <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin" aria-hidden />
            ) : data ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
            ) : (
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            )}
            {decoding
              ? t("reading")
              : data
                ? t("readOk", { name: data.full_name, id: data.id_number })
                : qrFailed
                  ? t("readFailed")
                  : null}
          </p>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200 hover:text-white"
        >
          <RotateCcw className="size-4" aria-hidden /> {photo ? t("retake") : t("choose")}
        </button>
        <button
          type="button"
          disabled={!canContinue}
          onClick={() =>
            step === "front"
              ? setStep("back")
              : onComplete({ front: photos.front!, back: photos.back!, data })
          }
          className="rounded-full bg-sky-500 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500"
        >
          {step === "front" ? t("next") : t("finish")}
        </button>
      </div>
    </div>
  );
}

function usePreview(file: File | undefined) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);
  return url;
}
