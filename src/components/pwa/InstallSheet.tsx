"use client";

import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { BellRing, Expand, Link2, Smartphone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  readInvite,
  showInstallDialog,
  useInstallSheet,
  writeInvite,
} from "@/lib/pwa/install";
import { afterLater, androidBrowserLink, type InstallWay } from "@/lib/pwa/install-rules";
import { toast } from "@/lib/utils/toast";

const PRIMARY =
  "flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#123b70] px-4 text-[15px] font-semibold text-white transition-colors hover:bg-[#0d2f5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";
const REASONS = [
  { key: "home", icon: Smartphone },
  { key: "full", icon: Expand },
  { key: "push", icon: BellRing },
] as const;

/** The invitation to install, with what this phone and browser can really do. */
export function InstallSheet({ way }: { way: InstallWay }) {
  const t = useTranslations("pwa.install");
  const locale = useLocale();
  const { open, setOpen } = useInstallSheet();

  const later = () => {
    writeInvite(afterLater(readInvite(), Date.now()));
    setOpen(false);
  };
  const install = async () => {
    setOpen(false);
    if (await showInstallDialog()) toast.success(t("installed"));
    else writeInvite(afterLater(readInvite(), Date.now()));
  };
  const alreadyAdded = () => {
    writeInvite({ ...readInvite(), done: true });
    setOpen(false);
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("copied"));
    } catch {
      toast.info(window.location.href);
    }
  };

  const inApp = way === "in-app-android" || way === "in-app-ios";
  const kind = way === "dialog" ? "dialog" : way === "ios" ? "ios" : "inApp";
  const steps = way === "ios" ? "ios.steps" : "inApp.steps";
  const button = (chunks: React.ReactNode) => (
    <b className="rounded bg-[#f1ece2] px-1.5 py-0.5 font-semibold whitespace-nowrap text-[#152b43]">
      {chunks}
    </b>
  );

  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? setOpen(true) : later())}>
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-in data-[state=open]:fade-in fixed inset-0 z-[80] bg-[#0b2545]/45 motion-reduce:animate-none" />
        <Dialog.Content
          lang={locale}
          // Focus the sheet, not a button: nobody pressed a key, so no button should look chosen.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
          className="data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom fixed inset-x-0 bottom-0 z-[80] mx-auto max-h-[92dvh] max-w-md overflow-y-auto rounded-t-2xl bg-[#fffefa] px-5 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))] text-[#152b43] shadow-[0_-12px_40px_rgba(11,37,69,0.25)] duration-300 focus:outline-none motion-reduce:animate-none"
        >
          <div className="flex items-center gap-3.5">
            <Image
              src="/pwa/icon-192.png"
              alt=""
              width={60}
              height={60}
              loading="eager"
              unoptimized
              className="size-[60px] shrink-0 rounded-[14px]"
            />
            <div className="min-w-0">
              <Dialog.Title className="text-lg leading-snug font-semibold text-balance">
                {t(`${kind}.title`)}
              </Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-slate-600">
                {t(`${kind}.subtitle`)}
              </Dialog.Description>
            </div>
          </div>

          {way === "dialog" ? (
            <ul className="mt-5 space-y-3">
              {REASONS.map(({ key, icon: Icon }) => (
                <li key={key} className="flex items-center gap-3 text-[15px]">
                  <Icon className="size-5 shrink-0 text-[#b85e15]" aria-hidden />
                  {t(`reasons.${key}`)}
                </li>
              ))}
            </ul>
          ) : null}

          {way === "in-app-android" ? (
            // A plain link: the browser only follows an intent address from a real tap.
            <a
              href={
                typeof window === "undefined" ? "#" : androidBrowserLink(window.location.href)
              }
              className={`${PRIMARY} mt-5`}
            >
              {t("inApp.open")}
            </a>
          ) : null}

          {way !== "dialog" ? (
            <>
              {way === "in-app-android" ? (
                <p className="mt-4 text-sm text-slate-600">{t("inApp.ifNotOpen")}</p>
              ) : null}
              <ol className="mt-4 space-y-3">
                {(way === "ios" ? (["1", "2", "3"] as const) : (["1", "2"] as const)).map(
                  (step) => (
                    <li key={step} className="flex gap-3 text-[15px] leading-7">
                      <span
                        aria-hidden
                        className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#e6edf7] text-[13px] font-bold text-[#123b70]"
                      >
                        {step}
                      </span>
                      <span>{t.rich(`${steps}.${step}`, { button })}</span>
                    </li>
                  ),
                )}
              </ol>
              {way === "ios" ? (
                <p className="mt-4 text-sm text-slate-600">{t("ios.note")}</p>
              ) : null}
            </>
          ) : null}

          <div className="mt-5 space-y-1">
            {way === "dialog" ? (
              <button type="button" onClick={() => void install()} className={PRIMARY}>
                {t("dialog.action")}
              </button>
            ) : way === "ios" ? (
              <button type="button" onClick={alreadyAdded} className={PRIMARY}>
                {t("ios.done")}
              </button>
            ) : way === "in-app-ios" ? (
              <button type="button" onClick={() => void copyLink()} className={PRIMARY}>
                <Link2 className="size-[18px]" aria-hidden />
                {t("inApp.copy")}
              </button>
            ) : null}
            <button
              type="button"
              onClick={later}
              className="h-11 w-full rounded-md text-[15px] font-semibold text-[#123b70] transition-colors hover:bg-[#f2eee6] focus-visible:outline-2 focus-visible:outline-[#123b70]"
            >
              {t(inApp ? "inApp.stay" : "later")}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
