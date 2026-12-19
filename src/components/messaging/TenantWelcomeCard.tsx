"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { MessagesSquare, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useInbox, useMarkRead, messagingApi } from "@/lib/api/messaging";

/**
 * First dashboard visit after move-in (DESIGN §5): "Bạn đã vào nhóm … · Mở nhóm" — shown while the tenant has
 * never opened their property group; dismissing marks the group read. Never redirects.
 */
export function TenantWelcomeCard() {
  const t = useTranslations("messaging.welcome");
  const inbox = useInbox({ kind: "PROPERTY_GROUP" });
  const directs = useInbox({ kind: "TENANT_DIRECT" });
  const group = inbox.data?.pages
    .flatMap((p) => p.data?.items ?? [])
    .find((g) => g.never_opened && g.status === "OPEN");
  const direct = directs.data?.pages
    .flatMap((p) => p.data?.items ?? [])
    .find((d) => d.property_id === group?.property_id && d.status === "OPEN");
  const markRead = useMarkRead(group?.id ?? "");
  const [hidden, setHidden] = useState(false);
  if (!group || hidden) return null;

  const dismiss = async () => {
    setHidden(true);
    const last = (await messagingApi.messages(group.id)).data?.items.at(-1);
    if (last) markRead.mutate(last.id);
  };
  const name = group.title.replace(/^Nhóm · /, "");
  const linkClass =
    "inline-flex min-h-9 items-center rounded-full px-4 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123b70]";

  return (
    <section
      role="status"
      className="relative flex flex-wrap items-center gap-3 rounded-2xl border border-[#e8e2d8] bg-[#fffefa] px-5 py-4"
    >
      <MessagesSquare className="size-8 shrink-0 text-[#123b70]" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900">{t("title", { name })}</p>
        <p className="text-sm text-slate-500">{t("text")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href={`${workspaceHref("tenant", "/messages")}?c=${group.id}`}
          className={`${linkClass} bg-[#123b70] text-white hover:bg-[#0e2f59]`}
        >
          {t("openGroup")}
        </Link>
        {direct ? (
          <Link
            href={`${workspaceHref("tenant", "/messages")}?c=${direct.id}`}
            className={`${linkClass} border border-[#123b70] text-[#123b70] hover:bg-[#edf3fb]`}
          >
            {t("messageOwner")}
          </Link>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => void dismiss()}
        aria-label={t("dismiss")}
        className="absolute top-2 right-2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="size-4" aria-hidden />
      </button>
    </section>
  );
}
