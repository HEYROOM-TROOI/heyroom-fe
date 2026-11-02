"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Users, Building2, DoorOpen, UserRound, Info, Send } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import { useCreateNotification } from "@/api/endpoints/notifications";
import { useGetProperties } from "@/api/endpoints/property";
import { useGetPropertyBuildings } from "@/api/endpoints/property";
import { useGetRooms } from "@/api/endpoints/rooms";
import { useGetResidents } from "@/api/endpoints/residents";
import {
  createNotificationSchema,
  type CreateNotificationFormValues,
  type NotificationFormLocale,
} from "@/lib/validations/notification";

/** Task 43 §3.2: only in_app + push are active; the rest render disabled. */
const CHANNELS = [
  { id: "in_app", active: true },
  { id: "push", active: true },
  { id: "email", active: false },
  { id: "sms", active: false },
  { id: "zalo", active: false },
] as const;

const AUDIENCE_TYPES = [
  { id: "all", icon: Users },
  { id: "building", icon: Building2 },
  { id: "room", icon: DoorOpen },
  { id: "individual", icon: UserRound },
] as const;

const TYPE_IDS = [
  "announcement",
  "reminder",
  "billing",
  "payment",
  "contract",
  "incident",
  "system_alert",
  "security_alert",
] as const;

export function NotificationCreateForm() {
  const t = useTranslations("notifications");
  const router = useRouter();
  const invalidate = useInvalidate();
  const locale = useLocale() as NotificationFormLocale;

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<CreateNotificationFormValues | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateNotificationFormValues>({
    resolver: zodResolver(createNotificationSchema(locale)),
    defaultValues: {
      title: "",
      body: "",
      type: "announcement",
      property_id: "",
      audience_type: "all",
      building_id: undefined,
      room_id: undefined,
      resident_id: undefined,
      channels: { in_app: true, push: true },
      schedule_mode: "now",
      scheduled_at: "",
      priority: "normal",
      deep_link: "",
    },
  });

  const propertyId = watch("property_id");
  const audienceType = watch("audience_type");
  const scheduleMode = watch("schedule_mode");
  const channels = watch("channels");

  const { data: propertiesData } = useGetProperties({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
    sortOrder: "asc",
    sortField: "name",
  });
  const { data: buildingsData } = useGetPropertyBuildings(propertyId, undefined, {
    query: { enabled: Boolean(propertyId) },
  });
  const { data: roomsData } = useGetRooms(
    {
      page: 1,
      pageSize: 200,
      filters: "deleted_at==null",
      sortOrder: "asc",
      sortField: "name",
    },
    { query: { enabled: audienceType === "room" } },
  );
  const { data: residentsData } = useGetResidents(
    {
      page: 1,
      pageSize: 200,
      filters: "deleted_at==null",
      sortOrder: "asc",
      sortField: "full_name",
    },
    { query: { enabled: audienceType === "individual" } },
  );

  const propertyOptions = useMemo(
    () => (propertiesData?.data?.rows ?? []).map((p) => ({ value: p.id, label: p.name })),
    [propertiesData],
  );
  const buildingOptions = useMemo(
    () => (buildingsData?.data?.rows ?? []).map((b) => ({ value: b.id, label: b.name })),
    [buildingsData],
  );
  const roomOptions = useMemo(
    () =>
      (roomsData?.data?.rows ?? [])
        .filter((r) => r.property_id === propertyId)
        .map((r) => ({ value: r.id, label: r.name })),
    [roomsData, propertyId],
  );
  const residentOptions = useMemo(
    () =>
      (residentsData?.data?.rows ?? [])
        .filter(
          (r) =>
            r.user_id &&
            r.property_access?.some(
              (access) => access.property_id === propertyId && access.status === "ACTIVE",
            ),
        )
        .map((r) => ({ value: r.id, label: r.full_name })),
    [residentsData, propertyId],
  );

  const createMutation = useCreateNotification({
    mutation: {
      onSuccess: async (result) => {
        toast.success(
          t("create.successToastWithCount", { count: result.data?.recipient_count ?? 0 }),
        );
        await invalidate.resource("notifications");
        router.push("/notifications/history");
      },
      onError: (error: unknown) => toast.apiError(error, t("create.apiError")),
    },
  });

  const buildPayload = (values: CreateNotificationFormValues) => {
    const channelList: Array<"in_app" | "push"> = [];
    if (values.channels.in_app) channelList.push("in_app");
    if (values.channels.push) channelList.push("push");
    const audience: Record<string, unknown> = {
      type: values.audience_type,
      property_id: values.property_id,
    };
    if (values.audience_type === "building") audience.building_id = values.building_id;
    if (values.audience_type === "room") audience.room_id = values.room_id;
    if (values.audience_type === "individual") audience.resident_id = values.resident_id;
    return {
      title: values.title.trim(),
      body: values.body.trim(),
      type: values.type,
      channels: channelList,
      audience,
      ...(values.schedule_mode === "schedule" && values.scheduled_at
        ? { scheduled_at: new Date(`${values.scheduled_at}:00+07:00`).toISOString() }
        : {}),
      priority: values.priority,
      ...(values.deep_link?.trim() ? { deep_link: values.deep_link.trim() } : {}),
    };
  };

  const onSubmit = (values: CreateNotificationFormValues) => {
    if (values.audience_type === "all") {
      // Task 43 §7.1: property-wide broadcast needs a final confirmation step.
      setPendingValues(values);
      setConfirmOpen(true);
      return;
    }
    createMutation.mutate({ data: buildPayload(values) as never });
  };

  const onConfirmBroadcast = () => {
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
        title={t("create.title")}
        description={t("create.description")}
        actions={
          <Button variant="outline" onClick={() => reset()}>
            {t("create.reset")}
          </Button>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("create.contentSection")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="notif-title">
                {t("create.titleLabel")} *
              </label>
              <Input
                id="notif-title"
                placeholder={t("create.titlePlaceholder")}
                {...register("title")}
              />
              {errorText(errors.title?.message)}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="notif-body">
                {t("create.bodyLabel")} *
              </label>
              <Textarea
                id="notif-body"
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
                    setValue("type", value as CreateNotificationFormValues["type"])
                  }
                  options={TYPE_IDS.map((id) => ({
                    value: id,
                    label: t(`create.type.${id}`),
                  }))}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="notif-deeplink">
                  {t("create.deepLinkLabel")}
                </label>
                <Input id="notif-deeplink" placeholder="/bills" {...register("deep_link")} />
                {errorText(errors.deep_link?.message)}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("create.audienceSection")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                {t("create.propertyLabel")} *
              </label>
              <Select
                value={propertyId}
                onValueChange={(value) => {
                  setValue("property_id", value, { shouldValidate: true });
                  setValue("building_id", undefined);
                  setValue("room_id", undefined);
                  setValue("resident_id", undefined);
                }}
                placeholder={t("create.propertyPlaceholder")}
                options={propertyOptions}
              />
              {errorText(errors.property_id?.message)}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {AUDIENCE_TYPES.map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={audienceType === id}
                  onClick={() => {
                    setValue("audience_type", id, { shouldValidate: true });
                    setValue("building_id", undefined);
                    setValue("room_id", undefined);
                    setValue("resident_id", undefined);
                  }}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                    audienceType === id && "ring-2",
                  )}
                  style={{
                    borderColor: audienceType === id ? "var(--primary)" : "var(--border)",
                  }}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {t(`create.target.${id}.label`)}
                    </span>
                    <span
                      className="block truncate text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {t(`create.target.${id}.description`)}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            {audienceType === "building" && (
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {t("create.buildingLabel")} *
                </label>
                <Select
                  value={watch("building_id") ?? ""}
                  onValueChange={(value) =>
                    setValue("building_id", value, { shouldValidate: true })
                  }
                  placeholder={t("create.buildingPlaceholder")}
                  options={buildingOptions}
                />
                {errorText(errors.building_id?.message)}
              </div>
            )}
            {audienceType === "room" && (
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {t("create.roomLabel")} *
                </label>
                <Select
                  value={watch("room_id") ?? ""}
                  onValueChange={(value) =>
                    setValue("room_id", value, { shouldValidate: true })
                  }
                  placeholder={t("create.roomPlaceholder")}
                  options={roomOptions}
                />
                {errorText(errors.room_id?.message)}
              </div>
            )}
            {audienceType === "individual" && (
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {t("create.residentLabel")} *
                </label>
                <Select
                  value={watch("resident_id") ?? ""}
                  onValueChange={(value) =>
                    setValue("resident_id", value, { shouldValidate: true })
                  }
                  placeholder={t("create.residentPlaceholder")}
                  options={residentOptions}
                />
                {errorText(errors.resident_id?.message)}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("create.channelSection")}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CHANNELS.map((channel) => {
                const activeChannel =
                  channel.active && (channel.id === "in_app" || channel.id === "push");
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

            <div className="grid gap-4 md:grid-cols-2">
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
                  <label className="mb-1.5 block text-sm font-medium" htmlFor="notif-schedule">
                    {t("create.scheduleTimeLabel")} ({t("create.scheduleTimezone")})
                  </label>
                  <Input
                    id="notif-schedule"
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
              <span>{t("create.deliveryHint")}</span>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/notifications")}
          >
            {t("create.cancel")}
          </Button>
          <Button
            type="submit"
            leftIcon={<Send className="h-4 w-4" />}
            disabled={isSubmitting || createMutation.isPending}
          >
            {createMutation.isPending ? t("create.sending") : t("create.submit")}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("create.broadcastConfirmTitle")}
        description={t("create.broadcastConfirmDescription")}
        confirmLabel={t("create.broadcastConfirmSubmit")}
        cancelLabel={t("create.cancel")}
        variant="warning"
        isLoading={createMutation.isPending}
        onConfirm={onConfirmBroadcast}
      />
    </div>
  );
}
