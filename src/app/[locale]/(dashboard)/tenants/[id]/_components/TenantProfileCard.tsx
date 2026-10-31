"use client";

import { Phone, Mail, Calendar } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useFormat } from "@/lib/i18n/use-format";
import type { TenantDetail } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface Props {
  tenant: TenantDetail;
  statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }>;
}

export function TenantProfileCard({ tenant, statusConfig }: Props) {
  const t = useTranslations("tenants");
  const fmt = useFormat();
  const status = statusConfig[tenant.status] || {
    labelKey: null,
    variant: "default" as BadgeVariant,
  };

  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-start gap-5">
          <Avatar name={tenant.fullName} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-gray-900">{tenant.fullName}</h2>
              <Badge variant={status.variant}>
                {status.labelKey ? t(status.labelKey) : tenant.status}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-gray-500">
              {t("profileCard.roomLine", {
                room: tenant.room,
                building: tenant.building,
                bed: tenant.bed,
              })}
            </p>
            <div className="mt-3 flex flex-wrap gap-4">
              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                <Phone className="h-3.5 w-3.5" /> {tenant.phone}
              </span>
              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                <Mail className="h-3.5 w-3.5" /> {tenant.email}
              </span>
              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                <Calendar className="h-3.5 w-3.5" />{" "}
                {t("profileCard.moveIn", { date: fmt.date(tenant.checkInDate) })}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
