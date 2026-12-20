"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useFormat } from "@/lib/i18n/use-format";
import { messagingApi, messagingKeys } from "@/lib/api/messaging";

const TABS = ["OPEN", "RESOLVED"] as const;

/** Admin: reported conversations (DESIGN §7.6). Opening one is audited. */
export default function ConversationReportsPage() {
  const t = useTranslations("messaging");
  const fmt = useFormat();
  const [tab, setTab] = useState<(typeof TABS)[number]>("OPEN");
  const list = useQuery({
    queryKey: messagingKeys.reports(tab),
    queryFn: () => messagingApi.reports(tab),
  });
  const rows = list.data?.data?.items ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("reports.title")} description={t("descriptionAdmin")} />
      <div className="flex flex-wrap gap-2" role="tablist">
        {TABS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium",
              tab === key
                ? "bg-[#123b70] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200",
            )}
          >
            {key === "OPEN" ? t("reports.open") : t("reports.resolved")}
          </button>
        ))}
      </div>
      {list.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-white px-6 py-14 text-center">
          <Flag className="size-10 text-slate-300" aria-hidden />
          <p className="mt-3 font-semibold text-slate-800">{t("reports.empty")}</p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e8e2d8] bg-white px-4 py-3"
            >
              <Badge variant={r.reason === "SCAM" ? "danger" : "warning"}>
                {t(`report.reasons.${r.reason}`)}
              </Badge>
              <span className="text-sm text-slate-700">
                {t(`kinds.${r.conversation_kind}`)}
              </span>
              <span className="text-xs text-slate-500">
                {t("reports.reportedAt", { time: fmt.dateTime(r.reported_at) })}
              </span>
              {r.note ? (
                <span className="w-full truncate text-sm text-slate-600 sm:w-auto sm:flex-1">
                  “{r.note}”
                </span>
              ) : (
                <span className="flex-1" />
              )}
              {r.status === "OPEN" ? (
                <Link
                  href={`/admin/conversation-reports/${r.id}`}
                  className="text-sm font-semibold text-[#123b70] hover:underline"
                >
                  {t("reports.openReview")}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
