"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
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

export function PolicyTable({
  policies,
  page,
  totalPages,
  total,
  onPageChange,
  onDelete,
  isDeleting,
}: PolicyTableProps) {
  const t = useTranslations("billing");
  if (policies.length === 0) {
    return null;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("reminders.colName")}</TableHead>
            <TableHead>{t("reminders.colType")}</TableHead>
            <TableHead>{t("reminders.colTiming")}</TableHead>
            <TableHead>{t("reminders.colChannels")}</TableHead>
            <TableHead>{t("reminders.colStatus")}</TableHead>
            <TableHead className="w-32">{t("reminders.colActions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {policies.map((policy) => {
            const reminderCfg =
              reminderTypeConfig[policy.reminder_type as ReminderType] ?? null;
            const statusCfg = statusConfig[policy.status as PolicyStatus] ?? null;

            const offsetLabel =
              policy.days_offset < 0
                ? t("reminders.daysBefore", { count: Math.abs(policy.days_offset) })
                : policy.days_offset === 0
                  ? t("reminders.onDue")
                  : t("reminders.daysAfter", { count: policy.days_offset });

            return (
              <TableRow key={policy.id}>
                <TableCell>
                  <span className="font-medium">{policy.name}</span>
                </TableCell>
                <TableCell>
                  <Badge variant={reminderCfg?.variant ?? "default"}>
                    {reminderCfg ? t(reminderCfg.labelKey) : policy.reminder_type}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm">
                    {t("reminders.timing", { offset: offsetLabel, time: policy.send_time })}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {((policy.channels as unknown as string[] | undefined) ?? []).map((ch) => {
                      const found = channelOptions(t).find((c) => c.value === ch);
                      return (
                        <Badge key={ch} variant="default">
                          {found ? found.label : ch}
                        </Badge>
                      );
                    })}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={statusCfg?.variant ?? "default"}>
                    {statusCfg ? t(statusCfg.labelKey) : policy.status}
                  </Badge>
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
