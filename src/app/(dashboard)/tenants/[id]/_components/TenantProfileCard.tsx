import { Phone, Mail, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { TenantDetail } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface Props {
  tenant: TenantDetail;
  statusConfig: Record<string, { label: string; variant: BadgeVariant }>;
}

export function TenantProfileCard({ tenant, statusConfig }: Props) {
  const status = statusConfig[tenant.status] || {
    label: tenant.status,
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
              <Badge variant={status.variant}>{status.label}</Badge>
            </div>
            <p className="mt-0.5 text-sm text-gray-500">
              Phòng {tenant.room} · {tenant.building} · {tenant.bed}
            </p>
            <div className="mt-3 flex flex-wrap gap-4">
              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                <Phone className="h-3.5 w-3.5" /> {tenant.phone}
              </span>
              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                <Mail className="h-3.5 w-3.5" /> {tenant.email}
              </span>
              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                <Calendar className="h-3.5 w-3.5" /> Vào ở {formatDate(tenant.checkInDate)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
