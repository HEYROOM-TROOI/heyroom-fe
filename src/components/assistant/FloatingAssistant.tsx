"use client";

import { Maximize2, MessageCircle, Sparkles, X } from "lucide-react";
import Image from "next/image";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useAiCapabilities } from "@/lib/api/assistant";
import { useUnreadCount } from "@/lib/api/messaging";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { DockMessages, RumiFooter, UnreadBanner } from "@/components/messaging/DockMessages";
import { useRumiGuide } from "@/components/guide/rumi-guide-store";
import { PERSONAL_INBOX } from "@/components/messaging/messages-href";
import { useMessagingDock, type DockTab } from "@/components/messaging/messaging-dock";
import { AssistantChat } from "./AssistantChat";
import { Mascot } from "./Mascot";

// Rumi, the one floating entry on public pages (INBOX_PLACEMENT 2026-12-20): a "Rumi · AI" tab with the
// find-room assistant (guests too) and, once signed in, a "Tin nhắn" tab with your own conversations — AI and
// people are never mixed in one thread. The trigger is portaled to document.body — the header's blur/transform
// would otherwise make it a containing block and pin the "fixed" button to the top-right.
// Also in the tenant's and the landlord's workspaces, except on the pages about money and contracts (MASCOT_RUMI
// §3.3): there Rumi comes only when a guide is asked for.
const SERIOUS_PAGES =
  /^(\/tenant|\/owner)?\/(bills|payments|invoices|contracts|room-checkout-requests|messages|payment-accounts|subscription|rentals\/[^/]+)(\/|$)|^\/tenant\/account\/contracts(\/|$)/;

export function FloatingAssistant({
  workspace = null,
}: {
  /** The workspace around it; null on public pages. */
  workspace?: "tenant" | "owner" | null;
}) {
  const t = useTranslations("assistant");
  const tm = useTranslations("messaging.dock");
  const pathname = usePathname();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const signedIn = isHydrated && isAuthenticated;
  const { open, tab, setOpen, setTab, setAvailable } = useMessagingDock();
  const unread = useUnreadCount(signedIn).data?.personal ?? 0;

  const guiding = useRumiGuide((state) => !!state.run);
  const capabilitiesQuery = useAiCapabilities(true, signedIn ? "user" : "guest");
  const capabilities = capabilitiesQuery.data?.data;
  const aiEnabled = !!capabilities?.enabled;
  const chatReady = aiEnabled && (capabilities?.tools?.length ?? 0) > 0;
  // Rumi stays for signed-in people even with the assistant off: the messages tab still works.
  const visible =
    (aiEnabled || signedIn) &&
    pathname !== "/assistant" &&
    pathname !== PERSONAL_INBOX &&
    !SERIOUS_PAGES.test(pathname);
  const activeTab: DockTab = !signedIn ? "ai" : !aiEnabled ? "messages" : tab;

  useEffect(() => {
    setAvailable(visible && signedIn);
    return () => setAvailable(false);
  }, [visible, signedIn, setAvailable]);

  if (!visible) return null;

  const trigger = (
    <DialogPrimitive.Trigger asChild>
      <Mascot
        aria-label={t("fab.open")}
        badge={signedIn ? unread : 0}
        away={guiding}
        // Above the tenant's bottom bar on phones and tablets.
        className={
          workspace === "tenant"
            ? "bottom-[calc(4.25rem+env(safe-area-inset-bottom))] sm:bottom-[calc(4.25rem+env(safe-area-inset-bottom))] lg:bottom-5"
            : undefined
        }
      />
    </DialogPrimitive.Trigger>
  );
  const tabs: { key: DockTab; label: string; Icon: typeof Sparkles; count: number }[] = [
    ...(aiEnabled
      ? [{ key: "ai" as const, label: tm("aiTab"), Icon: Sparkles, count: 0 }]
      : []),
    ...(signedIn
      ? [
          {
            key: "messages" as const,
            label: tm("messagesTab"),
            Icon: MessageCircle,
            count: unread,
          },
        ]
      : []),
  ];
  const firstName = user?.fullName?.trim().split(/\s+/).pop();
  const fullPage = activeTab === "ai" ? (chatReady ? "/assistant" : null) : PERSONAL_INBOX;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      {typeof document === "undefined" ? trigger : createPortal(trigger, document.body)}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-none" />
        <DialogPrimitive.Content
          aria-label={t("fab.panelAria")}
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[80dvh] min-h-0 flex-col overflow-hidden rounded-t-3xl bg-[#fffefa] pb-[env(safe-area-inset-bottom)] shadow-[0_30px_60px_-24px_rgba(15,23,42,0.45),0_0_0_1px_rgba(15,23,42,0.06)] focus:outline-none sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[min(41rem,82dvh)] sm:w-[25rem] sm:rounded-3xl sm:pb-0"
        >
          <div className="shrink-0 bg-gradient-to-br from-[#123b70] to-[#1d528f] px-3.5 pt-3 pb-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-white">
                <Image
                  src="/assistant/Rumi/rumi.webp"
                  alt=""
                  width={34}
                  height={34}
                  className="size-[34px] object-contain"
                />
                {activeTab === "ai" ? (
                  <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-[#16a34a]" />
                ) : null}
              </span>
              <div className="min-w-0">
                <DialogPrimitive.Title className="truncate text-[15px] leading-tight font-semibold">
                  {activeTab === "ai" ? tm("aiTitle") : tm("messagesTitle")}
                </DialogPrimitive.Title>
                <p className="truncate text-xs text-white/80">
                  {activeTab === "ai" ? tm("aiSubtitle") : tm("messagesSubtitle")}
                </p>
              </div>
              <div className="ml-auto flex shrink-0 items-center">
                {fullPage ? (
                  <Link
                    href={fullPage}
                    aria-label={t("fab.fullScreen")}
                    title={t("fab.fullScreen")}
                    className="inline-flex size-9 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Maximize2 className="size-4" aria-hidden="true" />
                  </Link>
                ) : null}
                <DialogPrimitive.Close
                  aria-label={t("fab.close")}
                  className="inline-flex size-9 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <X className="size-4" aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>
            </div>
            {tabs.length > 1 ? (
              <div
                role="tablist"
                aria-label={t("title")}
                className="mt-3 grid grid-cols-2 rounded-full bg-white/15 p-[3px]"
              >
                {tabs.map(({ key, label, Icon, count }) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === key}
                    onClick={() => setTab(key)}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[13px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white",
                      activeTab === key
                        ? "bg-white text-[#123b70] shadow-sm"
                        : "text-white/85 hover:text-white",
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden />
                    {label}
                    {count ? (
                      <span className="min-w-[18px] rounded-full bg-[#dc2626] px-1 text-[10px] leading-[18px] font-bold text-white">
                        {count > 99 ? "99+" : count}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          {activeTab === "ai" && signedIn ? <UnreadBanner /> : null}
          <div className="flex min-h-0 flex-1 flex-col">
            {activeTab === "messages" ? (
              <DockMessages />
            ) : isHydrated && chatReady ? (
              <AssistantChat
                variant="panel"
                workspace={workspace}
                blocked={capabilities?.quota?.limit_today === 0}
                firstName={signedIn ? firstName : undefined}
                footer={<RumiFooter signedIn={signedIn} />}
              />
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
