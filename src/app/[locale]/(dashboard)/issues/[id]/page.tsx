"use client";

import { use } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, UserCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { IssueDetailMain } from "./_components/IssueDetailMain";
import { IssueDetailSidebar } from "./_components/IssueDetailSidebar";
import {
  mockIssue,
  statusConfig,
  priorityConfig,
  categoryLabel,
  nextStatusOptions,
} from "./_mockup";

export default function IssueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("operations");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={mockIssue.title}
        description={t("issues.detail.description", {
          id,
          room: mockIssue.room,
          building: mockIssue.building,
        })}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/issues">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                {t("issues.detail.back")}
              </Button>
            </Link>
            <Button leftIcon={<UserCheck className="h-4 w-4" />} variant="secondary">
              {t("issues.detail.changeAssignee")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <IssueDetailMain
            issue={mockIssue}
            statusConfig={statusConfig}
            priorityConfig={priorityConfig}
            categoryLabel={categoryLabel}
            nextStatusOptions={nextStatusOptions}
          />
        </div>
        <div>
          <IssueDetailSidebar issue={mockIssue} categoryLabel={categoryLabel} />
        </div>
      </div>
    </div>
  );
}
