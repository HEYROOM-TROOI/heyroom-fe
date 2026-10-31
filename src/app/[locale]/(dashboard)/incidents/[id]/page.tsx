"use client";

import { use } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, UserCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { IncidentDetail } from "@/app/[locale]/(dashboard)/incidents/_components/IncidentDetail";
import { IncidentFiles } from "./_components/IncidentFiles";

export default function IncidentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("operations");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("incidents.detail.title")}
        description={`ID: ${id}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/incidents">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                {t("incidents.detail.back")}
              </Button>
            </Link>
            {/* <Button leftIcon={<UserCheck className="h-4 w-4" />} variant="secondary">
              Đổi người xử lý
            </Button> */}
          </div>
        }
      />

      <div className="flex w-full flex-col gap-6">
        <div>
          <IncidentDetail incidentId={id} />
        </div>
        <div>
          <IncidentFiles incidentId={id} />
        </div>
      </div>
    </div>
  );
}
