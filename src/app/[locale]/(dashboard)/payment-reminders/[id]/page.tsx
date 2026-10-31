"use client";

import { use } from "react";
import { useRouter } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, Pencil, Trash2, Bell } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import type { ReminderType, PolicyStatus } from "../_mockup";
import {
  useGetDebtReminderPolicyById,
  useDeleteDebtReminderPolicy,
} from "@/api/endpoints/debt-reminder-policies";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState, useCallback } from "react";
import { reminderTypeConfig, statusConfig, channelOptions } from "../_mockup";

export default function PolicyDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = use(props.params);
  const { id } = params;
  const t = useTranslations("billing");
  const tToast = useTranslations("billing.reminders");
  const fmt = useFormat();
  const router = useRouter();
  const invalidate = useInvalidate();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data, isLoading, isError } = useGetDebtReminderPolicyById(id);

  const deleteMutation = useDeleteDebtReminderPolicy({
    mutation: {
      onSuccess: async () => {
        toast.success(tToast("deletedToast"));
        await invalidate.resource("debtReminderPolicies");
        router.push("/payment-reminders");
      },
      onError: (error: unknown) => {
        toast.apiError(error, tToast("deleteErrorToast"));
      },
    },
  });

  const handleDelete = useCallback(() => {
    setConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    try {
      await deleteMutation.mutateAsync({ id });
    } catch (error: unknown) {
      toast.apiError(error, tToast("deleteErrorToast"));
    } finally {
      setConfirmOpen(false);
    }
  }, [id, deleteMutation, tToast]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <Bell className="h-12 w-12 text-gray-300" />
        <p className="text-sm text-gray-500">{t("reminders.notFound")}</p>
        <Link href="/payment-reminders">
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            {t("reminders.backToList")}
          </Button>
        </Link>
      </div>
    );
  }

  const policy = data.data;
  const reminderCfg = reminderTypeConfig[policy.reminder_type as ReminderType] ?? null;
  const statusCfg = statusConfig[policy.status as PolicyStatus] ?? null;

  const offsetLabel =
    policy.days_offset < 0
      ? t("reminders.daysBeforeDue", { count: Math.abs(policy.days_offset) })
      : policy.days_offset === 0
        ? t("reminders.onDueDateExact")
        : t("reminders.daysAfterDue", { count: policy.days_offset });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={policy.name}
        description={t("reminders.detailDesc")}
        actions={
          <div className="flex items-center gap-2">
            <Link href={`/payment-reminders/${id}/edit`}>
              <Button variant="outline" leftIcon={<Pencil className="h-4 w-4" />}>
                {t("reminders.editCta")}
              </Button>
            </Link>
            <Button
              variant="outline"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={handleDelete}
              loading={deleteMutation.isPending}
              className="text-red-600 hover:text-red-700"
            >
              {t("reminders.deleteCta")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => router.back()}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              {t("common.back")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("reminders.infoTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <DetailRow label={t("reminders.statusLabel")}>
              <Badge variant={statusCfg?.variant ?? "default"}>
                {statusCfg ? t(statusCfg.labelKey) : policy.status}
              </Badge>
            </DetailRow>
            <DetailRow label={t("reminders.typeLabel")}>
              <Badge variant={reminderCfg?.variant ?? "default"}>
                {reminderCfg ? t(reminderCfg.labelKey) : policy.reminder_type}
              </Badge>
            </DetailRow>
            <DetailRow label={t("reminders.sendTiming")}>{offsetLabel}</DetailRow>
            <DetailRow label={t("reminders.sendTimeLabel")}>{policy.send_time}</DetailRow>
            <DetailRow label={t("reminders.channelsLabel")}>
              <div className="flex flex-wrap gap-1">
                {((policy.channels as string[] | undefined) ?? []).map((ch) => {
                  const found = channelOptions(t).find((c) => c.value === ch);
                  return (
                    <Badge key={ch} variant="default">
                      {found?.label ?? ch}
                    </Badge>
                  );
                })}
              </div>
            </DetailRow>
            <DetailRow label={t("reminders.createdAt")}>
              {fmt.dateTime(policy.created_at)}
            </DetailRow>
            <DetailRow label={t("reminders.updatedAt")}>
              {fmt.dateTime(policy.updated_at)}
            </DetailRow>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {t("reminders.targetsTitle", { count: policy.targets?.length ?? 0 })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {policy.targets && policy.targets.length > 0 ? (
              <div className="flex flex-col gap-2">
                {policy.targets.map((target) => (
                  <TargetItem key={target.id} target={target} />
                ))}
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-gray-500">
                {t("reminders.noTargets")}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title={t("reminders.deleteTitle")}
        description={t("reminders.deleteConfirm", { name: policy.name })}
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-sm text-gray-500">{label}</span>
      <span className="text-right text-sm font-medium">{children}</span>
    </div>
  );
}

function TargetItem({
  target,
}: {
  target: {
    target_type: string;
    target_id: string | null;
    target_details?: {
      name?: string;
      code?: string;
      floor?: number;
      full_name?: string;
      phone?: string;
    } | null;
  };
}) {
  const t = useTranslations("billing");

  const typeLabel = t(`reminders.targetLabel.${target.target_type}`) as string;
  const details = target.target_details;

  let detailLabel = t("reminders.targetAll") as string;
  if (details) {
    if (target.target_type === "RESIDENT") {
      detailLabel = [details.full_name, details.phone].filter(Boolean).join(" · ");
    } else {
      detailLabel =
        [details.name, details.code].filter(Boolean).join(" (") + (details.code ? ")" : "");
    }
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-gray-500">{typeLabel}</span>
        <span className="text-sm font-medium">{detailLabel}</span>
      </div>
      {details?.floor != null && (
        <Badge variant="default">{t("reminders.floorBadge", { floor: details.floor })}</Badge>
      )}
    </div>
  );
}
