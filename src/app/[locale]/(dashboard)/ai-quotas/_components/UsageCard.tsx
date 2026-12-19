"use client";

import { useTranslations } from "next-intl";
import { BarChartComponent } from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AiUsageReport } from "@/lib/api/ai-quotas";
import { useFormat } from "@/lib/i18n/use-format";

/** Messages per day for the last 7 days, totals by role, and the heaviest users. */
export function UsageCard({ report }: { report: AiUsageReport | null }) {
  const t = useTranslations("assistant.admin");
  const fmt = useFormat();
  const chartData = (report?.days ?? []).map((day) => ({
    day: day.date.slice(8, 10) + "/" + day.date.slice(5, 7),
    [t("usageChartLabel")]: day.requests,
  }));
  const hasUsage = (report?.days ?? []).some(
    (day) => day.requests > 0 || day.guest_tokens > 0,
  );

  return (
    <section className="rounded-2xl border bg-white">
      <div className="border-b px-5 py-4">
        <h2 className="text-lg font-semibold">{t("usageTitle")}</h2>
      </div>
      {!hasUsage ? (
        <p className="py-8 text-center text-sm text-slate-500">{t("emptyUsage")}</p>
      ) : (
        <div className="grid gap-6 p-5 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <BarChartComponent
              data={chartData}
              dataKey={t("usageChartLabel")}
              nameKey="day"
              height={220}
            />
          </div>
          <div className="overflow-x-auto">
            <h3 className="mb-2 text-sm font-semibold text-slate-900">{t("byRoleTitle")}</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("colRole")}</TableHead>
                  <TableHead>{t("colRequests")}</TableHead>
                  <TableHead>{t("colTokens")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(report?.by_role ?? []).map((row) => (
                  <TableRow key={row.role}>
                    <TableCell className="text-sm font-medium">
                      {t(`role.${row.role}`)}
                    </TableCell>
                    <TableCell className="text-sm">{fmt.number(row.requests)}</TableCell>
                    <TableCell className="text-sm">{fmt.number(row.tokens)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="overflow-x-auto">
            <h3 className="mb-2 text-sm font-semibold text-slate-900">{t("topUsersTitle")}</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("colUser")}</TableHead>
                  <TableHead>{t("colRequests")}</TableHead>
                  <TableHead>{t("colTokens")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(report?.top_users ?? []).map((row) => (
                  <TableRow key={row.user_id}>
                    <TableCell>
                      <p className="text-sm font-medium">{row.full_name || row.email}</p>
                      {row.full_name && <p className="text-xs text-slate-500">{row.email}</p>}
                    </TableCell>
                    <TableCell className="text-sm">{fmt.number(row.requests)}</TableCell>
                    <TableCell className="text-sm">{fmt.number(row.tokens)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </section>
  );
}
