import Link from "next/link";
import { Eye, Trash2 } from "lucide-react";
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
import { formatDate } from "@/lib/utils";
import type { Tenant } from "../_types";
import type { BadgeVariant } from "@/components/ui/badge";

interface Props {
  tenants: Tenant[];
  statusConfig: Record<string, { label: string; variant: BadgeVariant }>;
  residenceRecordStatusConfig: Record<string, { label: string; variant: BadgeVariant }>;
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
  if (tenants.length === 0) {
    return (
      <EmptyState
        title="Không tìm thấy cư dân"
        description="Thử thay đổi từ khóa hoặc bộ lọc"
      />
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Cư dân</TableHead>
            <TableHead>Liên hệ</TableHead>
            <TableHead>CCCD</TableHead>
            <TableHead>Nơi ở</TableHead>
            <TableHead>Ngày vào</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Hồ sơ cư trú</TableHead>
            <TableHead className="w-32">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tenants.map((tenant) => {
            const status = statusConfig[tenant.status] || {
              label: tenant.status || "-",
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
                <TableCell>{formatDate(tenant.checkInDate)}</TableCell>
                <TableCell>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </TableCell>
                <TableCell>
                  {recordStatus && (
                    <Badge variant={recordStatus.variant}>{recordStatus.label}</Badge>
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
