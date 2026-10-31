"use client";

import { Eye, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { useFormat } from "@/lib/i18n/use-format";
import type { Tenant } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface Props {
  tenants: Tenant[];
  statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }>;
  residenceRecordStatusConfig: Record<string, { labelKey: string; variant: BadgeVariant }>;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onDelete: (id: string, name: string) => void;
  isDeleting?: boolean;
}

export function TenantsTable({
  tenants,
  statusConfig,
  residenceRecordStatusConfig,
  page,
  totalPages,
  onPageChange,
  onDelete,
  isDeleting,
}: Props) {
  const t = useTranslations("tenants");
  const fmt = useFormat();

  if (tenants.length === 0) {
    return <EmptyState title={t("table.notFound")} description={t("table.notFoundHint")} />;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("table.columns.tenant")}</TableHead>
            <TableHead>{t("table.columns.contact")}</TableHead>
            <TableHead>{t("table.columns.idNumber")}</TableHead>
            <TableHead>{t("table.columns.place")}</TableHead>
            <TableHead>{t("table.columns.checkIn")}</TableHead>
            <TableHead>{t("table.columns.status")}</TableHead>
            <TableHead>{t("table.columns.residenceRecord")}</TableHead>
            <TableHead className="w-32">{t("table.columns.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tenants.map((tenant) => {
            const status = statusConfig[tenant.status] || {
              labelKey: null,
              variant: "secondary" as BadgeVariant,
            };
            const recordStatus = residenceRecordStatusConfig[tenant.residenceRecordStatus];
            return (
              <TableRow key={tenant.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar name={tenant.fullName} size="sm" />
                    <div>
                      <p className="font-medium text-gray-900">{tenant.fullName}</p>
                      <p className="text-xs text-gray-500">{tenant.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{tenant.phone}</TableCell>
                <TableCell className="font-mono text-xs">{tenant.nationalId}</TableCell>
                <TableCell>
                  <span className="font-medium">{tenant.room}</span>
                  <span className="text-gray-500"> · {tenant.building}</span>
                </TableCell>
                <TableCell>{fmt.date(tenant.checkInDate)}</TableCell>
                <TableCell>
                  <Badge variant={status.variant}>
                    {status.labelKey ? t(status.labelKey) : tenant.status || "-"}
                  </Badge>
                </TableCell>
                <TableCell>
                  {recordStatus && (
                    <Badge variant={recordStatus.variant}>{t(recordStatus.labelKey)}</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Link href={`/tenants/${tenant.id}`}>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(tenant.id, tenant.fullName)}
                      disabled={isDeleting}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <Pagination
        meta={{ page, pageSize: 20, total: tenants.length, totalPages }}
        onPageChange={onPageChange}
      />
    </>
  );
}
