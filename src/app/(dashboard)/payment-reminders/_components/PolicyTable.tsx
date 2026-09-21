"use client";

import Link from "next/link";
import { Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  reminderTypeConfig,
  statusConfig,
  channelOptions,
  type ReminderType,
  type PolicyStatus,
} from "../_mockup";
import type { DebtReminderPolicyListItem } from "@/api/models";

interface PolicyTableProps {
  policies: DebtReminderPolicyListItem[];
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  onDelete: (id: string, name: string) => void;
  isDeleting?: boolean;
}

function channelLabels(channelValues: string[]) {
  return channelValues.map((ch) => {
    const found = channelOptions.find((c) => c.value === ch);
    return found ? found.label : ch;
  });
}

export function PolicyTable({
  policies,
  page,
  totalPages,
  total,
  onPageChange,
  onDelete,
  isDeleting,
}: PolicyTableProps) {
  if (policies.length === 0) {
    return null;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tên chính sách</TableHead>
            <TableHead>Loại nhắc</TableHead>
            <TableHead>Thời điểm</TableHead>
            <TableHead>Kênh gửi</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="w-32">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {policies.map((policy) => {
            const reminderCfg = reminderTypeConfig[policy.reminder_type as ReminderType] ?? {
              label: policy.reminder_type,
              variant: "default" as const,
            };
            const statusCfg = statusConfig[policy.status as PolicyStatus] ?? {
              label: policy.status,
              variant: "default" as const,
            };

            const offsetLabel =
              policy.days_offset < 0
                ? `${Math.abs(policy.days_offset)} ngày trước`
                : policy.days_offset === 0
                  ? "Đúng hạn"
                  : `${policy.days_offset} ngày sau`;

            return (
              <TableRow key={policy.id}>
                <TableCell>
                  <span className="font-medium">{policy.name}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={reminderCfg.variant}>{reminderCfg.label}</Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm">
                    {offsetLabel} lúc {policy.send_time}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {((policy.channels as unknown as string[] | undefined) ?? []).map((ch) => {
                      const label = channelLabels([ch])[0];
                      return (
                        <Badge key={ch} variant="default">
                          {label}
                        </Badge>
                      );
                    })}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Link href={`/payment-reminders/${policy.id}`}>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(policy.id, policy.name)}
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

      {totalPages > 1 && (
        <Pagination
          meta={{ page, pageSize: 20, total, totalPages }}
          onPageChange={onPageChange}
        />
      )}
    </>
  );
}
