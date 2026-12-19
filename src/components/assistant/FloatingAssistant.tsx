"use client";

import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useAiCapabilities } from "@/lib/api/assistant";
import { useAuthStore } from "@/lib/stores";
import { AssistantChat } from "./AssistantChat";

// Floating entry point for the find-room assistant on public pages. Guests and
// signed-in users get the same chat; capabilities stay anonymous-readable so
// the button can hide when the flag is off. The trigger is portaled to
// document.body — the header's blur/transform would otherwise make it a
// containing block and pin the "fixed" button to the top-right.
export function FloatingAssistant() {
  const t = useTranslations("assistant");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const capabilitiesQuery = useAiCapabilities(
    true,
    isHydrated && isAuthenticated ? "user" : "guest",
  );
  const capabilities = capabilitiesQuery.data?.data;
  const enabled = !!capabilities?.enabled;
  const chatReady = enabled && (capabilities?.tools?.length ?? 0) > 0;

  if (!enabled || pathname === "/assistant") return null;

  const trigger = (
    <DialogPrimitive.Trigger asChild>
      <button
        type="button"
        aria-label={t("fab.open")}
        className="fixed right-4 bottom-4 z-40 rounded-full transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] sm:right-6 sm:bottom-6"
      >
        <Image
          src="/assistant/mascot.png"
          alt=""
          width={80}
          height={83}
          className="h-auto w-20 drop-shadow-lg"
        />
      </button>
    </DialogPrimitive.Trigger>
  );

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      {typeof document === "undefined" ? trigger : createPortal(trigger, document.body)}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-none" />
        <DialogPrimitive.Content
          aria-label={t("fab.panelAria")}
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[80dvh] min-h-0 flex-col overflow-hidden rounded-t-2xl border border-[#e8e2d8] bg-white shadow-2xl focus:outline-none sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[min(38rem,80dvh)] sm:w-[26rem] sm:rounded-2xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#e8e2d8] bg-[#fffefa] px-4 py-2">
            <DialogPrimitive.Title className="text-sm font-semibold text-slate-900">
              {t("title")}
            </DialogPrimitive.Title>
            <div className="flex shrink-0 items-center gap-1">
              {chatReady && (
                <Link
                  href="/assistant"
                  aria-label={t("fab.fullScreen")}
                  title={t("fab.fullScreen")}
                  className="inline-flex size-11 items-center justify-center rounded-full text-[#123b70] transition hover:bg-[#edf3fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]"
                >
                  <Maximize2 className="size-4" aria-hidden="true" />
                </Link>
              )}
              <DialogPrimitive.Close
                aria-label={t("fab.close")}
                className="inline-flex size-11 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100"
              >
                <X className="size-4" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            {isHydrated && chatReady ? (
              <AssistantChat blocked={capabilities?.quota?.limit_today === 0} />
            ) : isHydrated ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-sm text-slate-600">{t("unavailable.title")}</p>
                <Link
                  href="/find-room"
                  className="text-sm font-semibold text-[#123b70] underline underline-offset-4"
                >
                  {t("unavailable.browse")}
                </Link>
              </div>
            ) : null}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
