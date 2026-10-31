"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { UserCheck } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFormat } from "@/lib/i18n/use-format";
import type { IssueDetail } from "../_types";

interface Props {
  issue: IssueDetail;
  categoryLabel: Record<string, string>;
}

export function IssueDetailSidebar({ issue, categoryLabel }: Props) {
  const t = useTranslations("operations");
  const fmt = useFormat();
  const categoryKey = categoryLabel[issue.category];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t("issues.detail.infoTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col gap-4 text-sm">
            {[
              {
                label: t("issues.detail.roomLabel"),
                value: `${issue.room} · ${issue.building}`,
              },
              { label: t("issues.detail.floorLabel"), value: issue.floor },
              {
                label: t("issues.detail.categoryLabel"),
                value: categoryKey ? t(categoryKey) : "—",
              },
              { label: t("issues.detail.createdAtLabel"), value: fmt.date(issue.createdAt) },
              {
                label: t("issues.detail.updatedAtLabel"),
                value: fmt.dateTime(issue.updatedAt),
              },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="font-medium text-gray-900">{value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("issues.detail.reporterTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex items-center gap-3">
            <Avatar name={issue.reporter.name} />
            <div>
              <Link
                href={`/tenants/${issue.reporter.id}`}
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                {issue.reporter.name}
              </Link>
              <p className="text-xs text-gray-500">{issue.reporter.phone}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("issues.detail.technicianTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          {issue.assignee ? (
            <div className="flex items-center gap-3">
              <Avatar name={issue.assignee.name} />
              <div>
                <p className="text-sm font-semibold text-gray-900">{issue.assignee.name}</p>
                <p className="text-xs text-gray-500">{issue.assignee.phone}</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-3">
              <p className="text-sm text-gray-400 italic">{t("issues.detail.unassigned")}</p>
              <Button size="sm" leftIcon={<UserCheck className="h-4 w-4" />}>
                {t("issues.detail.assignNow")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
