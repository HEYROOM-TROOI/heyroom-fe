"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { ArrowLeft, Send, Users, Building2, Home } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import { useCreateNotification } from "@/api/endpoints/notifications";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetApartments } from "@/api/endpoints/apartments";
import { useGetResidents } from "@/api/endpoints/residents";
import type { NotificationMutateBody } from "@/api/models";

type TargetType = "all" | "building" | "apartment" | "tenant";

const TARGET_ICONS: Record<TargetType, React.ElementType> = {
  all: Users,
  building: Building2,
  apartment: Home,
  tenant: Users,
};

const TARGET_IDS: TargetType[] = ["all", "building", "apartment", "tenant"];

const CHANNEL_IDS = ["in_app", "push", "email", "sms"] as const;

export function NotificationCreateForm() {
  const t = useTranslations("notifications");
  const router = useRouter();
  const invalidate = useInvalidate();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [deepLink, setDeepLink] = useState("");
  const [target, setTarget] = useState<TargetType>("all");
  const [channels, setChannels] = useState<string[]>(["in_app", "push"]);
  const [selectedBuildingId, setSelectedBuildingId] = useState("");
  const [selectedApartmentId, setSelectedApartmentId] = useState("");
  const [selectedResidentId, setSelectedResidentId] = useState("");
  const [scheduleMode, setScheduleMode] = useState<"now" | "schedule">("now");
  const [scheduledAt, setScheduledAt] = useState("");
  const [priority, setPriority] = useState("normal");

  const { data: buildingsData } = useGetBuildings({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
    sortOrder: "asc",
    sortField: "name",
  });

  const { data: apartmentsData } = useGetApartments({
    page: 1,
    pageSize: 100,
    filters: selectedBuildingId
      ? `deleted_at==null,building_id==${selectedBuildingId}`
      : "deleted_at==null",
    sortOrder: "asc",
    sortField: "name",
  });

  const { data: residentsData } = useGetResidents({
    page: 1,
    pageSize: 100,
    filters: "deleted_at==null",
    sortOrder: "asc",
    sortField: "full_name",
  });

  const buildingOptions = useMemo(() => {
    const rows = buildingsData?.data?.rows ?? [];
    return rows.map((b) => ({ value: b.id, label: b.name }));
  }, [buildingsData]);

  const apartmentOptions = useMemo(() => {
    const rows = apartmentsData?.data?.rows ?? [];
    return rows.map((a) => ({ value: a.id, label: a.name }));
  }, [apartmentsData]);

  const residentOptions = useMemo(() => {
    const rows = residentsData?.data?.rows ?? [];
    return rows
      .filter((r) => r.user_id != null)
      .map((r) => ({
        value: r.user_id!,
        label: r.full_name,
      }));
  }, [residentsData]);

  const toggleChannel = (id: string) =>
    setChannels((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));

  const targetOptions = TARGET_IDS.map((id) => ({
    value: id,
    icon: TARGET_ICONS[id],
    label: t(`create.target.${id}.label`),
    description: t(`create.target.${id}.description`),
  }));

  const channelOptions = CHANNEL_IDS.map((id) => ({
    id,
    label: t(`create.channels.${id}.label`),
    description: t(`create.channels.${id}.description`),
  }));

  const createNotificationMutation = useCreateNotification({
    mutation: {
      onSuccess: async () => {
        toast.success(t("create.successToast"));
        await invalidate.resource("notifications");
        router.push("/notifications");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("create.apiError"));
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !body.trim()) {
      toast.error(t("create.errorTitleBody"));
      return;
    }

    if (channels.length === 0) {
      toast.error(t("create.errorNoChannel"));
      return;
    }

    if (target === "building" && !selectedBuildingId) {
      toast.error(t("create.errorNoBuilding"));
      return;
    }

    if (target === "apartment" && !selectedApartmentId) {
      toast.error(t("create.errorNoApartment"));
      return;
    }

    if (target === "tenant" && !selectedResidentId) {
      toast.error(t("create.errorNoResident"));
      return;
    }

    const data: Record<string, unknown> = {};
    if (deepLink.trim()) data.deep_link = deepLink.trim();
    if (target === "building") data.building_id = selectedBuildingId;
    if (target === "apartment") data.apartment_id = selectedApartmentId;

    const payload: NotificationMutateBody = {
      title: title.trim(),
      body: body.trim(),
      type: "system_alert",
      channel: channels[0] as NotificationMutateBody["channel"],
      data: data,
      priority: priority === "high" ? 1 : 0,
      scheduled_at: scheduleMode === "schedule" && scheduledAt ? scheduledAt : null,
    };

    if (target === "tenant" && selectedResidentId) {
      payload.user_id = selectedResidentId;
    }

    createNotificationMutation.mutate({ data: payload });
  };

  const isSubmitting = createNotificationMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <PageHeader
        title={t("create.title")}
        description={t("create.description")}
        actions={
          <div className="flex gap-2">
            <Link href="/notifications">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                {t("create.cancel")}
              </Button>
            </Link>
            <Button
              type="submit"
              leftIcon={<Send className="h-4 w-4" />}
              loading={isSubmitting}
            >
              {t("create.sendNowButton")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{t("create.contentTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      label={t("create.titleLabel")}
                      placeholder={t("create.titlePlaceholder")}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Textarea
                  label={t("create.bodyLabel")}
                  placeholder={t("create.bodyPlaceholder")}
                  rows={5}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  required
                />
                <Input
                  label={t("create.deepLinkLabel")}
                  placeholder={t("create.deepLinkPlaceholder")}
                  value={deepLink}
                  onChange={(e) => setDeepLink(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("create.targetTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 grid grid-cols-2 gap-3">
                {targetOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTarget(opt.value)}
                    className={cn(
                      "flex items-start gap-3 rounded-lg border p-3 text-left transition-colors",
                      target === opt.value
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:bg-gray-50",
                    )}
                  >
                    <opt.icon
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        target === opt.value ? "text-blue-600" : "text-gray-400",
                      )}
                    />
                    <div>
                      <p
                        className={cn(
                          "text-sm font-medium",
                          target === opt.value ? "text-blue-700" : "text-gray-900",
                        )}
                      >
                        {opt.label}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">{opt.description}</p>
                    </div>
                  </button>
                ))}
              </div>

              {target === "building" && (
                <Select
                  label={t("create.selectBuilding")}
                  options={buildingOptions}
                  value={selectedBuildingId}
                  onChange={(e) => setSelectedBuildingId(e.target.value)}
                />
              )}
              {target === "apartment" && (
                <div className="grid grid-cols-2 gap-3">
                  <Select
                    label={t("create.buildingSelect")}
                    options={buildingOptions}
                    value={selectedBuildingId}
                    onChange={(e) => {
                      setSelectedBuildingId(e.target.value);
                      setSelectedApartmentId("");
                    }}
                  />
                  <Select
                    label={t("create.apartmentSelect")}
                    options={apartmentOptions}
                    value={selectedApartmentId}
                    onChange={(e) => setSelectedApartmentId(e.target.value)}
                  />
                </div>
              )}
              {target === "tenant" && (
                <Select
                  label={t("create.selectResident")}
                  options={residentOptions}
                  value={selectedResidentId}
                  onChange={(e) => setSelectedResidentId(e.target.value)}
                />
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("create.channelsTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                {channelOptions.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => toggleChannel(ch.id)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border p-3 text-left",
                      channels.includes(ch.id)
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200",
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2",
                        channels.includes(ch.id)
                          ? "border-blue-600 bg-blue-600"
                          : "border-gray-300",
                      )}
                    >
                      {channels.includes(ch.id) && (
                        <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="none">
                          <path
                            d="M2 6l3 3 5-5"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{ch.label}</p>
                      <p className="text-xs text-gray-500">{ch.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("create.scheduleTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    id="send-now"
                    name="schedule"
                    checked={scheduleMode === "now"}
                    onChange={() => setScheduleMode("now")}
                    className="h-4 w-4"
                  />
                  <label htmlFor="send-now" className="text-sm text-gray-700">
                    {t("create.sendNowOption")}
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    id="send-schedule"
                    name="schedule"
                    checked={scheduleMode === "schedule"}
                    onChange={() => setScheduleMode("schedule")}
                    className="h-4 w-4"
                  />
                  <label htmlFor="send-schedule" className="text-sm text-gray-700">
                    {t("create.scheduleOption")}
                  </label>
                </div>
                {scheduleMode === "schedule" && (
                  <Input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("create.priorityTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                options={[
                  { value: "normal", label: t("create.priority.normal") },
                  { value: "high", label: t("create.priority.high") },
                ]}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
