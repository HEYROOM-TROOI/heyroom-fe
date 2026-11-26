"use client";

import { Maximize2, MessageCircle, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useAiCapabilities } from "@/lib/api/assistant";
import { useAuthStore } from "@/lib/stores";
import { AssistantChat } from "./AssistantChat";
import { ASSISTANT_NOTICE_KEY } from "./DataNotice";

// Floating entry point for the find-room assistant on public pages. Anonymous
// capabilities keep the button honest for guests; the panel itself never
// calls the chat API before sign-in.
export function FloatingAssistant() {
  const t = useTranslations("assistant");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [noticeAcked, setNoticeAcked] = useState(() => {
    try {
      return (
        typeof window !== "undefined" && localStorage.getItem(ASSISTANT_NOTICE_KEY) === "1"
      );
    } catch {
      return false;
    }
  });

  const capabilitiesQuery = useAiCapabilities(
    true,
    isHydrated && isAuthenticated ? "user" : "guest",
  );
  const capabilities = capabilitiesQuery.data?.data;
  const enabled = !!capabilities?.enabled;
  const chatReady = enabled && (capabilities?.tools?.length ?? 0) > 0;

  if (!enabled || pathname === "/assistant") return null;

  const ackNotice = () => {
    try {
      localStorage.setItem(ASSISTANT_NOTICE_KEY, "1");
    } catch {
      // localStorage unavailable — the notice reappears next open.
    }
    setNoticeAcked(true);
  };

  const returnTo = encodeURIComponent(pathname || "/");

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={t("fab.open")}
          className="fixed right-5 bottom-5 z-40 flex size-13 items-center justify-center rounded-full bg-[#123b70] text-white shadow-lg transition hover:bg-[#0e2f59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70] sm:right-6 sm:bottom-6"
        >
          <MessageCircle className="size-6" aria-hidden="true" />
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-none" />
        <DialogPrimitive.Content
          aria-label={t("fab.panelAria")}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[80dvh] min-h-0 flex-col overflow-hidden rounded-t-2xl border border-[#e8e2d8] bg-white shadow-2xl focus:outline-none sm:inset-x-auto sm:right-6 sm:bottom-24 sm:h-[min(38rem,80dvh)] sm:w-[26rem] sm:rounded-2xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#e8e2d8] bg-[#fffefa] px-4 py-3">
            <DialogPrimitive.Title className="text-sm font-semibold text-slate-900">
              {t("title")}
            </DialogPrimitive.Title>
            <div className="flex items-center gap-1">
              {isHydrated && isAuthenticated && (
                <Link
                  href="/assistant"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#123b70] transition hover:bg-[#edf3fb]"
                >
                  <Maximize2 className="size-3.5" aria-hidden="true" /> {t("fab.fullScreen")}
                </Link>
              )}
              <DialogPrimitive.Close
                aria-label={t("fab.close")}
                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100"
              >
                <X className="size-4" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            {isHydrated && isAuthenticated && chatReady ? (
              <AssistantChat noticeAcked={noticeAcked} onAckNotice={ackNotice} compact />
            ) : isHydrated && isAuthenticated ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-sm text-slate-600">{t("unavailable.title")}</p>
                <Link
                  href="/find-room"
                  className="text-sm font-semibold text-[#123b70] underline underline-offset-4"
                >
                  {t("unavailable.browse")}
                </Link>
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="text-base font-medium text-slate-800">{t("greeting")}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {[0, 1, 2, 3].map((index) => (
                    <span
                      key={index}
                      className="rounded-full border border-[#e8e2d8] bg-[#fffefa] px-3.5 py-2 text-xs text-slate-600"
                    >
                      {t(`suggestion${index}`)}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-slate-500">{t("fab.signInHint")}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Link
                    href={`/login?returnTo=${returnTo}`}
                    className="inline-flex min-h-11 items-center rounded-full bg-[#123b70] px-5 text-sm font-semibold text-white transition hover:bg-[#0e2f59]"
                  >
                    {t("fab.signIn")}
                  </Link>
                  <Link
                    href={`/register?returnTo=${returnTo}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-[#123b70] px-5 text-sm font-semibold text-[#123b70] transition hover:bg-[#edf3fb]"
                  >
                    {t("fab.signUp")}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
