"use client";

import { useState, useMemo } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { AlertCircle, ArrowLeft, Save, User, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui";
import { useCreateIncident } from "@/api/endpoints/incidents";
import { useGetIncidentTypes } from "@/api/endpoints/incident-types";
import { useGetRooms } from "@/api/endpoints/rooms";
import { useGetResidents } from "@/api/endpoints/residents";
import { useGetTechnicians } from "@/api/endpoints/technicians";
import type { IncidentCreateBody } from "@/api/models/incidentCreateBody";
import { SelectOption } from "@/app/[locale]/(dashboard)/incidents/_types";
import { INCIDENT_STATUS_CONFIG, INCIDENT_PRIORITY_CONFIG } from "../_constants";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export default function IncidentCreatePage() {
  const t = useTranslations("operations");
  const router = useRouter();
  const invalidate = useInvalidate();
  const [formData, setFormData] = useState<IncidentCreateBody>({
    title: "",
    description: "",
    type_id: "",
    room_id: "",
    reporter_id: "",
    technician_id: "",
    priority: "",
    status: "",
  });

  const { data: incidentTypesData } = useGetIncidentTypes({
    page: 1,
    pageSize: 100,
    sortOrder: "desc",
    sortField: "created_at",
    filters: "deleted_at==null",
  });

  const { data: roomData } = useGetRooms({
    page: 1,
    pageSize: 100,
    sortOrder: "desc",
    sortField: "created_at",
    filters: "deleted_at==null",
  });

  const { data: residentsData } = useGetResidents({
    page: 1,
    pageSize: 100,
    sortOrder: "desc",
    sortField: "created_at",
    filters: "deleted_at==null",
  });

  const { data: techniciansData } = useGetTechnicians({
    page: 1,
    pageSize: 100,
    sortOrder: "desc",
    sortField: "created_at",
    filters: "deleted_at==null",
  });

  const typeOptions: SelectOption[] = useMemo(() => {
    const options: SelectOption[] = [
      { value: "", label: t("incidents.create.typePlaceholder") },
    ];

    if (incidentTypesData?.data?.rows) {
      options.push(
        ...incidentTypesData.data.rows.map((row) => ({
          value: row.id.toString(),
          label: row.name,
        })),
      );
    }

    return options;
  }, [incidentTypesData, t]);

  const roomOptions: SelectOption[] = useMemo(() => {
    const options: SelectOption[] = [
      { value: "", label: t("incidents.create.roomPlaceholder") },
    ];
    if (roomData?.data?.rows) {
      options.push(
        ...roomData.data.rows.map((room) => ({
          value: room.id.toString(),
          label: room.name,
        })),
      );
    }
    return options;
  }, [roomData, t]);

  const residentOptions: SelectOption[] = useMemo(() => {
    const options: SelectOption[] = [
      { value: "", label: t("incidents.create.reporterPlaceholder") },
    ];
    if (residentsData?.data?.rows) {
      options.push(
        ...residentsData.data.rows
          .filter((r) => r.user_id != null)
          .map((r) => ({
            value: r.user_id!,
            label: r.full_name,
          })),
      );
    }
    return options;
  }, [residentsData, t]);

  const technicianOptions: SelectOption[] = useMemo(() => {
    const options: SelectOption[] = [
      { value: "", label: t("incidents.create.technicianPlaceholder") },
    ];
    if (techniciansData?.data?.rows) {
      options.push(
        ...techniciansData.data.rows.map((row) => ({
          value: row.id.toString(),
          label: row.full_name || "N/A",
        })),
      );
    }
    return options;
  }, [techniciansData, t]);

  const statusOptions: SelectOption[] = useMemo(() => {
    return [
      { value: "", label: t("incidents.create.statusPlaceholder") },
      ...Object.entries(INCIDENT_STATUS_CONFIG).map(([value, { labelKey }]) => ({
        value,
        label: t(labelKey),
      })),
    ];
  }, [t]);

  const priorityOptions: SelectOption[] = useMemo(() => {
    return [
      { value: "", label: t("incidents.create.priorityPlaceholder") },
      ...Object.entries(INCIDENT_PRIORITY_CONFIG).map(([value, { labelKey }]) => ({
        value,
        label: t(labelKey),
      })),
    ];
  }, [t]);

  const { mutate: createIncident, isPending: isSubmitting } = useCreateIncident({
    mutation: {
      onSuccess: async () => {
        toast.success(t("incidents.create.success"));
        await invalidate.resource("incidents");
        router.push("/incidents");
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("incidents.create.error"));
      },
    },
  });

  const onChange = (field: keyof IncidentCreateBody, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.title ||
      !formData.description ||
      !formData.type_id ||
      !formData.room_id ||
      !formData.reporter_id ||
      !formData.priority ||
      !formData.status
    ) {
      toast.error(t("incidents.create.missingFields"));
      return;
    }

    createIncident({ data: formData });
  };

  if (isSubmitting) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-1.5 text-sm">
          <Link
            href="/dashboard"
            className="text-gray-500 transition-colors hover:text-gray-700"
          >
            {t("incidents.create.breadcrumbHome")}
          </Link>
          <span className="text-gray-400">/</span>
          <Link
            href="/incidents"
            className="text-gray-500 transition-colors hover:text-gray-700"
          >
            {t("incidents.create.breadcrumbIncidents")}
          </Link>
          <span className="text-gray-400">/</span>
          <span className="font-medium text-gray-800">
            {t("incidents.create.breadcrumbCurrent")}
          </span>
        </div>
        <div className="relative py-12">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm">
        <Link
          href="/dashboard"
          className="text-gray-500 transition-colors hover:text-gray-700"
        >
          {t("incidents.create.breadcrumbHome")}
        </Link>
        <span className="text-gray-400">/</span>
        <Link
          href="/incidents"
          className="text-gray-500 transition-colors hover:text-gray-700"
        >
          {t("incidents.create.breadcrumbIncidents")}
        </Link>
        <span className="text-gray-400">/</span>
        <span className="font-medium text-gray-800">
          {t("incidents.create.breadcrumbCurrent")}
        </span>
      </nav>

      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "var(--gradient-mesh)" }}
        />
        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-brand-50 text-brand-500 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-gray-800">
              {t("incidents.create.title")}
            </h1>
            <p className="mt-0.5 text-sm text-gray-500">{t("incidents.create.description")}</p>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4 md:gap-6">
        {/* Section 1: Thông tin sự cố */}
        <Card>
          <CardHeader className="mb-4">
            <CardTitle className="flex items-center gap-2">
              <div className="bg-brand-50 flex h-8 w-8 items-center justify-center rounded-lg">
                <AlertCircle className="text-brand-500 h-4 w-4" />
              </div>
              {t("incidents.create.sectionInfo")}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label={t("incidents.create.titleLabel")}
                  placeholder={t("incidents.create.titlePlaceholder")}
                  value={formData.title}
                  onChange={(e) => onChange("title", e.target.value)}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  label={t("incidents.create.descriptionLabel")}
                  placeholder={t("incidents.create.descriptionPlaceholder")}
                  value={formData.description}
                  onChange={(e) => onChange("description", e.target.value)}
                  rows={4}
                  required
                />
              </div>
              <Select
                label={t("incidents.create.typeLabel")}
                value={formData.type_id}
                onChange={(e) => onChange("type_id", e.target.value)}
                options={typeOptions}
                required
              />
              <Select
                label={t("incidents.create.roomLabel")}
                value={formData.room_id}
                onChange={(e) => onChange("room_id", e.target.value)}
                options={roomOptions}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Nguoi lien quan */}
        <Card>
          <CardHeader className="mb-4">
            <CardTitle className="flex items-center gap-2">
              <div className="bg-brand-50 flex h-8 w-8 items-center justify-center rounded-lg">
                <User className="text-brand-500 h-4 w-4" />
              </div>
              {t("incidents.create.sectionPeople")}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label={t("incidents.create.reporterLabel")}
                value={formData.reporter_id}
                onChange={(e) => onChange("reporter_id", e.target.value)}
                options={residentOptions}
                required
              />
              <Select
                label={t("incidents.create.technicianLabel")}
                value={formData.technician_id ?? undefined}
                onChange={(e) => onChange("technician_id", e.target.value)}
                options={technicianOptions}
              />
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Phan loai */}
        <Card>
          <CardHeader className="mb-4">
            <CardTitle className="flex items-center gap-2">
              <div className="bg-brand-50 flex h-8 w-8 items-center justify-center rounded-lg">
                <Tag className="text-brand-500 h-4 w-4" />
              </div>
              {t("incidents.create.sectionClassification")}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label={t("incidents.create.priorityLabel")}
                value={formData.priority}
                onChange={(e) => onChange("priority", e.target.value)}
                options={priorityOptions}
                required
              />
              <Select
                label={t("incidents.create.statusLabel")}
                value={formData.status}
                onChange={(e) => onChange("status", e.target.value)}
                options={statusOptions}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Action buttons */}
        <div className="sticky bottom-0 z-10 flex justify-end gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            {t("incidents.create.cancel")}
          </Button>
          <Button type="submit" leftIcon={<Save className="h-4 w-4" />} loading={isSubmitting}>
            {t("incidents.create.submit")}
          </Button>
        </div>
      </form>
    </div>
  );
}
