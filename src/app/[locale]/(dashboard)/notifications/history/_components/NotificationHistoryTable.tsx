"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";
import { useCancelNotification } from "@/api/endpoints/notifications";
import { useInvalidate } from "@/lib/query/invalidate";
import type { NotificationHistoryItem } from "@/api/models";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

interface Props {
  items: NotificationHistoryItem[];
  count: number;
  page: number;
  onPageChange: (page: number) => void;
}

const PAGE_SIZE = 20;

const STATUS_BADGE_VARIANT: Record<string, "success" | "warning" | "danger" | "secondary"> = {
  sent: "success",
  queued: "warning",
  cancelled: "secondary",
  failed: "danger",
};

/** Raw audience/channel values are API data; labels resolve via t() keys. */
const AUDIENCE_LABEL_KEYS: Record<string, string> = {
  all: "history.audience.all",
  building: "history.audience.building",
  room: "history.audience.room",
  individual: "history.audience.individual",
};

const CHANNEL_LABEL_KEYS: Record<string, string> = {
  in_app: "channel.in_app",
  push: "channel.push",
  email: "channel.email",
  sms: "channel.sms",
  zalo: "channel.zalo",
};

export function NotificationHistoryTable({ items, count, page, onPageChange }: Props) {
  const t = useTranslations("notifications");
  const fmt = useFormat();
  const invalidate = useInvalidate();
  const [cancelTarget, setCancelTarget] = useState<NotificationHistoryItem | null>(null);

  const cancelMutation = useCancelNotification({
    mutation: {
      onSuccess: async () => {
        toast.success(t("history.cancelSuccessToast"));
        await invalidate.resource("notifications");
        setCancelTarget(null);
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("history.cancelErrorToast"));
      },
    },
  });

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("history.table.title")}</TableHead>
            <TableHead>{t("history.table.target")}</TableHead>
            <TableHead>{t("history.table.channel")}</TableHead>
            <TableHead className="text-right">{t("history.table.sent")}</TableHead>
            <TableHead className="text-right">{t("history.table.read")}</TableHead>
            <TableHead className="text-right">{t("history.table.failed")}</TableHead>
            <TableHead>{t("history.table.time")}</TableHead>
            <TableHead>{t("history.table.status")}</TableHead>
            <TableHead aria-label={t("history.table.actions")} />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="py-10 text-center text-sm text-gray-500">
                {t("history.empty")}
              </TableCell>
            </TableRow>
          ) : (
            items.map((n) => (
              <TableRow key={n.id}>
                <TableCell className="max-w-xs">
                  <p className="truncate font-medium text-gray-900">{n.title}</p>
                  <p className="truncate text-xs text-gray-400">
                    {n.recipient_count} {t("history.table.recipients")}
                  </p>
                </TableCell>
                <TableCell className="text-sm text-gray-600">
                  {AUDIENCE_LABEL_KEYS[n.audience_type]
                    ? t(AUDIENCE_LABEL_KEYS[n.audience_type])
                    : n.audience_type}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {(n.channels ?? []).map((c) => {
                      const key = CHANNEL_LABEL_KEYS[c];
                      return (
                        <span
                          key={c}
                          className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600"
                        >
                          {key ? t(key) : c}
                        </span>
                      );
                    })}
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {n.delivery?.sent ?? 0}
                </TableCell>
                <TableCell className="text-right">{n.read_count}</TableCell>
                <TableCell className="text-right">
                  {(n.delivery?.failed ?? 0) > 0 ? (
                    <span className="text-red-600">{n.delivery?.failed}</span>
                  ) : (
                    0
                  )}
                </TableCell>
                <TableCell className="text-sm text-gray-600">
                  {fmt.dateTime(n.scheduled_at ?? n.created_at)}
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_BADGE_VARIANT[n.status] ?? "secondary"}>
                    {t(`history.status.${n.status}`)}
                  </Badge>
                </TableCell>
                <TableCell>
                  {n.status === "queued" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<XCircle className="h-4 w-4" />}
                      onClick={() => setCancelTarget(n)}
                    >
                      {t("history.cancelAction")}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {count > PAGE_SIZE && (
        <div className="border-t p-3">
          <Pagination
            meta={{
              page,
              totalPages: Math.ceil(count / PAGE_SIZE),
              total: count,
              pageSize: PAGE_SIZE,
            }}
            onPageChange={onPageChange}
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
        title={t("history.cancelConfirmTitle")}
        description={t("history.cancelConfirmDescription", {
          title: cancelTarget?.title ?? "",
        })}
        confirmLabel={t("history.cancelAction")}
        cancelLabel={t("create.cancel")}
        variant="warning"
        isLoading={cancelMutation.isPending}
        onConfirm={() => {
          if (cancelTarget) cancelMutation.mutate({ campaignId: cancelTarget.id });
        }}
      />
    </>
  );
}
