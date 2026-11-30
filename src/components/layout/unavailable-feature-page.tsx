"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle, MessageCircle, Search, Send } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useAuthStore } from "@/lib/stores";
import { workspaceFromPath, workspaceHref } from "@/lib/auth/workspace-routes";
import { UnavailableBadge } from "@/components/ui/unavailable-badge";

const CHAT_FEATURES = new Set(["supportChat", "ownerSupport"]);

export function UnavailableFeaturePage({ feature }: { feature: string }) {
  const t = useTranslations("navigation.unavailable");
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const role = workspaceFromPath(pathname) ?? user?.primaryRole ?? user?.role ?? "tenant";

  if (CHAT_FEATURES.has(feature)) {
    return <UnavailableChatShell feature={feature} />;
  }

  return (
    <section
      role="status"
      className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center md:p-12"
    >
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <div className="mt-5 flex items-center justify-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          {t(`features.${feature}`)}
        </h1>
        <UnavailableBadge />
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{t(`reasons.${feature}`)}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        <span className="font-semibold text-slate-800">{t("conditionTitle")}:</span>{" "}
        {t(`conditions.${feature}`)}
      </p>
      <Link
        href={workspaceHref(role, "/dashboard")}
        className="mt-6 inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors"
        style={{ background: "var(--primary)" }}
      >
        {t("backToDashboard")}
      </Link>
    </section>
  );
}

/**
 * Static, non-interactive mock of the future support-chat screen (Rentora
 * "Live Messages" layout). Everything is disabled; zero requests are fired.
 */
function UnavailableChatShell({ feature }: { feature: string }) {
  const t = useTranslations("navigation.unavailable");

  return (
    <section role="status" className="space-y-4">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-[28px]">
            {t(`features.${feature}`)}
          </h1>
          <UnavailableBadge />
        </div>
        <p className="mt-1 text-sm text-slate-500">{t(`reasons.${feature}`)}</p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
        <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-red-500" />
        <p className="text-sm leading-6 text-amber-900">
          <span className="font-semibold">{t("conditionTitle")}:</span>{" "}
          {t(`conditions.${feature}`)}
        </p>
      </div>

      <div className="grid gap-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,.04)] md:grid-cols-[280px_minmax(0,1fr)]">
        {/* Conversation list */}
        <div className="border-b border-slate-200 md:border-r md:border-b-0">
          <div className="border-b border-slate-100 p-3">
            <div className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-slate-400">
              <Search className="size-4" aria-hidden="true" />
              <input
                type="search"
                disabled
                placeholder={t("chatSearchPlaceholder")}
                aria-label={t("chatSearchPlaceholder")}
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
            </div>
          </div>
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <MessageCircle className="size-8 text-slate-300" aria-hidden="true" />
            <p className="text-sm text-slate-500">{t("chatEmptyList")}</p>
          </div>
        </div>

        {/* Message pane */}
        <div className="flex min-h-[320px] flex-col">
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-12 text-center">
            <MessageCircle className="size-8 text-slate-300" aria-hidden="true" />
            <p className="text-sm text-slate-500">{t("chatEmptyThread")}</p>
          </div>
          <div className="flex items-center gap-3 border-t border-slate-100 p-3">
            <textarea
              disabled
              rows={1}
              placeholder={t("chatInputPlaceholder")}
              aria-label={t("chatInputPlaceholder")}
              className="h-10 flex-1 resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400"
            />
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-lg bg-[#2563eb]/50 px-4 text-sm font-medium text-white"
            >
              <Send className="size-4" aria-hidden="true" />
              {t("chatSend")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
