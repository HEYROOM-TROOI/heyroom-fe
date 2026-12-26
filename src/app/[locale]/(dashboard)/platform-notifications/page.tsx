"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Send, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CardTable } from "@/components/ui/card-table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import { useFormat } from "@/lib/i18n/use-format";
import { useAuthStore } from "@/lib/stores";
import {
  useCancelPlatformNotification,
  useCreatePlatformNotification,
  useGetPlatformNotificationHistory,
  usePreviewPlatformNotificationAudience,
} from "@/api/endpoints/notifications";
import type { NotificationHistoryItem } from "@/api/models";
import {
  PLATFORM_ROLES,
  platformNotificationSchema,
  type NotificationFormLocale,
  type PlatformNotificationFormValues,
} from "@/lib/validations/notification";

/** Task 45 §5.1: only in_app + push are active; the rest render disabled. */
const CHANNELS = [
  { id: "in_app", active: true },
  { id: "push", active: true },
  { id: "email", active: false },
  { id: "sms", active: false },
  { id: "zalo", active: false },
] as const;

const TYPE_IDS = ["announcement", "reminder", "system_alert", "security_alert"] as const;

const STATUS_BADGE_VARIANT: Record<string, "success" | "warning" | "danger" | "secondary"> = {
  sent: "success",
  queued: "warning",
  cancelled: "secondary",
  failed: "danger",
};

/**
 * Task 45 §4.1 — Admin Platform Notifications: role-cohort audience with a
 * server-side per-role preview before a confirmed broadcast, plus platform
 * history isolated from Owner property history. No property/building/room
 * targeting exists here by design.
 */
export default function PlatformNotificationsPage() {
  const t = useTranslations("notifications");
  const tNav = useTranslations("navigation.items");
  const locale = useLocale() as NotificationFormLocale;
  const invalidate = useInvalidate();
  const fmt = useFormat();
  const user = useAuthStore((state) => state.user);

  const [preview, setPreview] = useState<{
    total: number;
    by_role: Record<string, number>;
  } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<PlatformNotificationFormValues | null>(
    null,
  );
  const [historyPage, setHistoryPage] = useState(1);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PlatformNotificationFormValues>({
    resolver: zodResolver(platformNotificationSchema(locale)),
    defaultValues: {
      title: "",
      body: "",
      type: "announcement",
      // Task 45 §4.1: admin cohort is explicit-only; never default self-send.
      roles: ["owner", "staff", "tenant"],
      channels: { in_app: true, push: true },
      schedule_mode: "now",
      scheduled_at: "",
      priority: "normal",
      deep_link: "",
    },
  });

  const roles = watch("roles");
  const channels = watch("channels");
  const scheduleMode = watch("schedule_mode");

  const { data: historyData, isLoading: historyLoading } = useGetPlatformNotificationHistory(
    { page: historyPage, pageSize: 10 },
    { query: { enabled: user?.primaryRole === "admin" } },
  );
  const historyRows = (historyData?.data?.rows ?? []) as NotificationHistoryItem[];

  const previewMutation = usePreviewPlatformNotificationAudience({
    mutation: {
      onSuccess: (result) => {
        setPreview(result.data ?? null);
      },
      onError: (error: unknown) => toast.apiError(error, t("platform.previewError")),
    },
  });

  const createMutation = useCreatePlatformNotification({
    mutation: {
      onSuccess: async (result) => {
        toast.success(
          t("platform.successToastWithCount", { count: result.data?.recipient_count ?? 0 }),
        );
        setPreview(null);
        await invalidate.resource("notifications");
        setHistoryPage(1);
      },
      onError: (error: unknown) => toast.apiError(error, t("platform.apiError")),
    },
  });

  const cancelMutation = useCancelPlatformNotification({
    mutation: {
      onSuccess: async () => {
        toast.success(t("platform.cancelToast"));
        await invalidate.resource("notifications");
      },
      onError: (error: unknown) => toast.apiError(error, t("platform.apiError")),
    },
  });

  const toggleRole = (role: (typeof PLATFORM_ROLES)[number]) => {
    const next = roles.includes(role)
      ? roles.filter((entry) => entry !== role)
      : [...roles, role];
    setValue("roles", next, { shouldValidate: true });
    setPreview(null);
  };

  const buildPayload = (values: PlatformNotificationFormValues) => {
    const channelList: Array<"in_app" | "push"> = [];
    if (values.channels.in_app) channelList.push("in_app");
    if (values.channels.push) channelList.push("push");
    return {
      title: values.title.trim(),
      body: values.body.trim(),
      type: values.type,
      roles: values.roles,
      channels: channelList,
      ...(values.schedule_mode === "schedule" && values.scheduled_at
        ? { scheduled_at: new Date(`${values.scheduled_at}:00+07:00`).toISOString() }
        : {}),
      priority: values.priority,
      ...(values.deep_link?.trim() ? { deep_link: values.deep_link.trim() } : {}),
    };
  };

  const onPreview = () => {
    const values = watch();
    const parsed = platformNotificationSchema(locale).safeParse(values);
    if (!parsed.success) {
      toast.info(parsed.error.issues[0]?.message ?? t("platform.previewError"));
      return;
    }
    previewMutation.mutate({ data: { roles: parsed.data.roles } as never });
  };

  const onSubmit = (values: PlatformNotificationFormValues) => {
    // Task 45 §4.1: broadcast always goes through a final confirm step.
    setPendingValues(values);
    setConfirmOpen(true);
  };

  const onConfirmSend = () => {
    if (!pendingValues) return;
    setConfirmOpen(false);
    createMutation.mutate({ data: buildPayload(pendingValues) as never });
    setPendingValues(null);
  };

  const errorText = (message?: string) =>
    message ? (
      <p className="mt-1 text-xs" style={{ color: "var(--danger)" }}>
        {message}
      </p>
    ) : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={tNav("platformNotifications")}
        description={t("platform.description")}
      />

      <Card>
        <CardHeader>
          <CardTitle>{t("platform.composerTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="platform-title">
                {t("create.titleLabel")}
              </label>
              <Input
                id="platform-title"
                placeholder={t("create.titlePlaceholder")}
                {...register("title")}
              />
              {errorText(errors.title?.message)}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="platform-body">
                {t("create.bodyLabel")}
              </label>
              <Textarea
                id="platform-body"
                rows={4}
                placeholder={t("create.bodyPlaceholder")}
                {...register("body")}
              />
              {errorText(errors.body?.message)}
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {t("create.typeLabel")}
                </label>
                <Select
                  value={watch("type")}
                  onValueChange={(value) =>
                    setValue("type", value as PlatformNotificationFormValues["type"])
                  }
                  options={TYPE_IDS.map((id) => ({
                    value: id,
                    label: t(`create.type.${id}`),
                  }))}
                />
              </div>
              <div>
                <label
                  className="mb-1.5 block text-sm font-medium"
                  htmlFor="platform-deeplink"
                >
                  {t("create.deepLinkLabel")}
                </label>
                <Input
                  id="platform-deeplink"
                  placeholder="/dashboard"
                  {...register("deep_link")}
                />
                {errorText(errors.deep_link?.message)}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                {t("platform.rolesLabel")} *
              </label>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {PLATFORM_ROLES.map((role) => (
                  <label
                    key={role}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl border p-3",
                      role === "admin" && "border-dashed",
                    )}
                    style={{ borderColor: "var(--border)" }}
                    title={role === "admin" ? t("platform.adminRoleHint") : undefined}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Users
                        className="h-4 w-4 shrink-0"
                        style={{ color: "var(--text-muted)" }}
                      />
                      <span className="truncate text-sm font-medium">
                        {t(`platform.role.${role}`)}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={roles.includes(role)}
                      onChange={() => toggleRole(role)}
                    />
                  </label>
                ))}
              </div>
              {errorText(errors.roles?.message as string | undefined)}
              <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                {t("platform.rolesHint")}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CHANNELS.map((channel) => {
                const activeChannel = channel.active;
                const checked = activeChannel && channels[channel.id as "in_app" | "push"];
                return (
                  <label
                    key={channel.id}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl border p-3",
                      !activeChannel && "cursor-not-allowed opacity-50",
                    )}
                    style={{ borderColor: "var(--border)" }}
                    title={activeChannel ? undefined : t("create.channelUnsupported")}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">
                        {t(`channel.${channel.id}`)}
                      </span>
                      {!activeChannel && (
                        <span className="block text-xs" style={{ color: "var(--text-muted)" }}>
                          {t("create.channelUnsupported")}
                        </span>
                      )}
                    </span>
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={checked}
                      disabled={!activeChannel}
                      aria-disabled={!activeChannel}
                      onChange={(event) =>
                        setValue(
                          `channels.${channel.id as "in_app" | "push"}` as const,
                          event.target.checked,
                          {
                            shouldValidate: true,
                          },
                        )
                      }
                    />
                  </label>
                );
              })}
            </div>
            {errorText(errors.channels?.message as string | undefined)}

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {t("create.scheduleLabel")}
                </label>
                <Select
                  value={scheduleMode}
                  onValueChange={(value) =>
                    setValue("schedule_mode", value as "now" | "schedule")
                  }
                  options={[
                    { value: "now", label: t("create.scheduleNow") },
                    { value: "schedule", label: t("create.scheduleLater") },
                  ]}
                />
              </div>
              {scheduleMode === "schedule" && (
                <div>
                  <label
                    className="mb-1.5 block text-sm font-medium"
                    htmlFor="platform-schedule"
                  >
                    {t("create.scheduleTimeLabel")} ({t("create.scheduleTimezone")})
                  </label>
                  <Input
                    id="platform-schedule"
                    type="datetime-local"
                    {...register("scheduled_at")}
                  />
                  {errorText(errors.scheduled_at?.message)}
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {t("create.priorityLabel")}
                </label>
                <Select
                  value={watch("priority")}
                  onValueChange={(value) => setValue("priority", value as "normal" | "high")}
                  options={[
                    { value: "normal", label: t("create.priority.normal") },
                    { value: "high", label: t("create.priority.high") },
                  ]}
                />
              </div>
            </div>

            <div
              className="flex items-start gap-2 rounded-lg p-3 text-xs"
              style={{ background: "var(--surface-subtle)", color: "var(--text-muted)" }}
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t("platform.deliveryHint")}</span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onPreview}
                disabled={previewMutation.isPending}
              >
                {previewMutation.isPending
                  ? t("platform.previewing")
                  : t("platform.previewAction")}
              </Button>
              <Button
                type="submit"
                leftIcon={<Send className="h-4 w-4" />}
                disabled={isSubmitting || createMutation.isPending}
              >
                {createMutation.isPending ? t("create.sending") : t("create.submit")}
              </Button>
            </div>

            {preview && (
              <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)" }}>
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {t("platform.previewTitle", { count: preview.total })}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PLATFORM_ROLES.map((role) => (
                    <Badge key={role} variant={roles.includes(role) ? "secondary" : "default"}>
                      {t(`platform.role.${role}`)}: {preview.by_role[role] ?? 0}
                    </Badge>
                  ))}
                </div>
                {preview.total === 0 && (
                  <p className="mt-2 text-xs" style={{ color: "var(--danger)" }}>
                    {t("platform.previewEmpty")}
                  </p>
                )}
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("platform.historyTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {historyLoading ? (
            <p className="py-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>
              {t("recent.loading")}
            </p>
          ) : historyRows.length === 0 ? (
            <p className="py-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>
              {t("recent.empty")}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <CardTable className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left" style={{ borderColor: "var(--border)" }}>
                    <th className="py-2 pr-3 font-medium">{t("history.table.title")}</th>
                    <th className="py-2 pr-3 font-medium">{t("history.table.status")}</th>
                    <th className="py-2 pr-3 font-medium">{t("history.table.recipients")}</th>
                    <th className="py-2 pr-3 font-medium">{t("history.table.time")}</th>
                    <th className="py-2 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {historyRows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-b last:border-b-0"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <td className="max-w-60 truncate py-2 pr-3">{row.title}</td>
                      <td className="py-2 pr-3">
                        <Badge variant={STATUS_BADGE_VARIANT[row.status] ?? "secondary"}>
                          {t(`history.status.${row.status}`)}
                        </Badge>
                      </td>
                      <td className="py-2 pr-3">{row.recipient_count}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">
                        {fmt.dateTime(row.created_at)}
                      </td>
                      <td className="py-2 text-right">
                        {row.status === "queued" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (row.id) cancelMutation.mutate({ campaignId: row.id });
                            }}
                            disabled={cancelMutation.isPending}
                          >
                            {t("history.cancelAction")}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </CardTable>
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("platform.broadcastConfirmTitle")}
        description={t("platform.broadcastConfirmDescription", { count: preview?.total ?? 0 })}
        confirmLabel={t("platform.broadcastConfirmSubmit")}
        cancelLabel={t("create.cancel")}
        variant="warning"
        isLoading={createMutation.isPending}
        onConfirm={onConfirmSend}
      />
    </div>
  );
}
