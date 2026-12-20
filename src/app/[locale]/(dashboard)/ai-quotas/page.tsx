"use client";

import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/page-header";
import { getAiUsageReport } from "@/lib/api/ai-quotas";
import { useFormat } from "@/lib/i18n/use-format";
import { OverridesCard } from "./_components/OverridesCard";
import { RoleLimitsCard } from "./_components/RoleLimitsCard";
import { UsageCard } from "./_components/UsageCard";

/** Admin: AI assistant daily limits by role, per-user exceptions, and usage (AI-QUOTA). */
export default function AiQuotasPage() {
  const t = useTranslations("assistant.admin");
  const fmt = useFormat();
  const usage = useQuery({
    queryKey: ["ai-usage", 7],
    queryFn: () => getAiUsageReport(7),
  });
  const report = usage.data?.data ?? null;
  const today = report?.days.at(-1);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          [t("statRequests"), fmt.number(today?.requests ?? 0)],
          [t("statTokens"), fmt.number(today?.tokens ?? 0)],
          [t("statGuestTokens"), fmt.number(today?.guest_tokens ?? 0)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-white p-5">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
          </div>
        ))}
      </section>

      <RoleLimitsCard />
      <OverridesCard />
      <UsageCard report={report} />
    </div>
  );
}
