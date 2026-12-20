"use client";

import { Maximize2, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useAiCapabilities } from "@/lib/api/assistant";
import { useUnreadCount } from "@/lib/api/messaging";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { DockMessages, RumiHandover } from "@/components/messaging/DockMessages";
import { PERSONAL_INBOX } from "@/components/messaging/messages-href";
import { useMessagingDock, type DockTab } from "@/components/messaging/messaging-dock";
import { AssistantChat } from "./AssistantChat";
import { Mascot } from "./Mascot";

// Rumi, the one floating entry on public pages (INBOX_PLACEMENT 2026-12-20): a "Rumi · AI" tab with the
// find-room assistant (guests too) and, once signed in, a "Tin nhắn" tab with your own conversations — AI and
// people are never mixed in one thread. The trigger is portaled to document.body — the header's blur/transform
// would otherwise make it a containing block and pin the "fixed" button to the top-right.
export function FloatingAssistant() {
  const t = useTranslations("assistant");
  const tm = useTranslations("messaging.dock");
  const pathname = usePathname();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const signedIn = isHydrated && isAuthenticated;
  const { open, tab, setOpen, setTab, setAvailable } = useMessagingDock();
  const unread = useUnreadCount(signedIn).data?.personal ?? 0;

  const capabilitiesQuery = useAiCapabilities(true, signedIn ? "user" : "guest");
  const capabilities = capabilitiesQuery.data?.data;
  const aiEnabled = !!capabilities?.enabled;
  const chatReady = aiEnabled && (capabilities?.tools?.length ?? 0) > 0;
  // Rumi stays for signed-in people even with the assistant off: the messages tab still works.
  const visible =
    (aiEnabled || signedIn) && pathname !== "/assistant" && pathname !== PERSONAL_INBOX;
  const activeTab: DockTab = !signedIn ? "ai" : !aiEnabled ? "messages" : tab;

  useEffect(() => {
    setAvailable(visible && signedIn);
    return () => setAvailable(false);
  }, [visible, signedIn, setAvailable]);

  if (!visible) return null;

  const trigger = (
    <DialogPrimitive.Trigger asChild>
      <Mascot aria-label={t("fab.open")} badge={signedIn ? unread : 0} />
    </DialogPrimitive.Trigger>
  );
  const tabs: { key: DockTab; label: string }[] = [
    ...(aiEnabled ? [{ key: "ai" as const, label: tm("aiTab") }] : []),
    ...(signedIn
      ? [
          {
            key: "messages" as const,
            label: unread ? `${tm("messagesTab")} (${unread})` : tm("messagesTab"),
          },
        ]
      : []),
  ];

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
          <div className="flex items-center justify-between gap-3 border-b border-[#e8e2d8] bg-[#fffefa] px-2 py-1.5">
            <DialogPrimitive.Title className="sr-only">{t("title")}</DialogPrimitive.Title>
            <div role="tablist" aria-label={t("title")} className="flex min-w-0 gap-1">
              {tabs.map((x) => (
                <button
                  key={x.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === x.key}
                  onClick={() => setTab(x.key)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm font-semibold transition",
                    activeTab === x.key
                      ? "bg-[#123b70] text-white"
                      : "text-slate-600 hover:bg-slate-100",
                  )}
                >
                  {x.label}
                </button>
              ))}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {activeTab === "ai" && chatReady && (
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
            {activeTab === "messages" ? (
              <DockMessages />
            ) : isHydrated && chatReady ? (
              <>
                <AssistantChat blocked={capabilities?.quota?.limit_today === 0} />
                {signedIn ? <RumiHandover /> : null}
              </>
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
