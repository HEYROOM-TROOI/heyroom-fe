"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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
import { SelectOption } from "@/app/(dashboard)/incidents/_types";
import { INCIDENT_STATUS_CONFIG, INCIDENT_PRIORITY_CONFIG } from "../_constants";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

export default function IncidentCreatePage() {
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
    const options: SelectOption[] = [{ value: "", label: "Chọn loại sự cố" }];

    if (incidentTypesData?.data?.rows) {
      options.push(
        ...incidentTypesData.data.rows.map((t) => ({
          value: t.id.toString(),
          label: t.name,
        })),
      );
    }

    return options;
  }, [incidentTypesData]);

  const roomOptions: SelectOption[] = useMemo(() => {
    const options: SelectOption[] = [{ value: "", label: "Chọn phòng" }];
    if (roomData?.data?.rows) {
      options.push(
        ...roomData.data.rows.map((room) => ({
          value: room.id.toString(),
          label: room.name,
        })),
      );
    }
    return options;
  }, [roomData]);

  const residentOptions: SelectOption[] = useMemo(() => {
    const options: SelectOption[] = [{ value: "", label: "Chọn người báo" }];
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
  }, [residentsData]);

  const technicianOptions: SelectOption[] = useMemo(() => {
    const options: SelectOption[] = [{ value: "", label: "Chọn kỹ thuật viên" }];
    if (techniciansData?.data?.rows) {
      options.push(
        ...techniciansData.data.rows.map((t) => ({
          value: t.id.toString(),
          label: t.full_name || "N/A",
        })),
      );
    }
    return options;
  }, [techniciansData]);

  const statusOptions: SelectOption[] = useMemo(() => {
    return [
      { value: "", label: "Chọn trạng thái" },
      ...Object.entries(INCIDENT_STATUS_CONFIG).map(([value, { label }]) => ({
        value,
        label,
      })),
    ];
  }, []);

  const priorityOptions: SelectOption[] = useMemo(() => {
    return [
      { value: "", label: "Chọn mức độ" },
      ...Object.entries(INCIDENT_PRIORITY_CONFIG).map(([value, { label }]) => ({
        value,
        label,
      })),
    ];
  }, []);

  const { mutate: createIncident, isPending: isSubmitting } = useCreateIncident({
    mutation: {
      onSuccess: async () => {
        toast.success("Sự cố đã được ghi nhận");
        await invalidate.resource("incidents");
        router.push("/incidents");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Lỗi xảy ra khi ghi nhận sự cố");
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
      toast.error("Vui lòng điền đầy đủ các trường bắt buộc");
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
            Trang chu
          </Link>
          <span className="text-gray-400">/</span>
          <Link
            href="/incidents"
            className="text-gray-500 transition-colors hover:text-gray-700"
          >
            Su co
          </Link>
          <span className="text-gray-400">/</span>
          <span className="font-medium text-gray-800">Ghi nhan</span>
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
          Trang chu
        </Link>
        <span className="text-gray-400">/</span>
        <Link
          href="/incidents"
          className="text-gray-500 transition-colors hover:text-gray-700"
        >
          Su co
        </Link>
        <span className="text-gray-400">/</span>
        <span className="font-medium text-gray-800">Ghi nhan</span>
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
            <h1 className="text-xl font-bold tracking-tight text-gray-800">Ghi nhận sự cố</h1>
            <p className="mt-0.5 text-sm text-gray-500">
              Tạo báo cáo mới cho sự cố của cư dân
            </p>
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
              Thông tin sự cố
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Tiêu đề *"
                  placeholder="VD: Máy lạnh không hoạt động"
                  value={formData.title}
                  onChange={(e) => onChange("title", e.target.value)}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  label="Mô tả chi tiết *"
                  placeholder="Mô tả chi tiết về sự cố, thời gian xảy ra, hiện tượng..."
                  value={formData.description}
                  onChange={(e) => onChange("description", e.target.value)}
                  rows={4}
                  required
                />
              </div>
              <Select
                label="Loại sự cố *"
                value={formData.type_id}
                onChange={(e) => onChange("type_id", e.target.value)}
                options={typeOptions}
                required
              />
              <Select
                label="Phòng *"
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
              Người liên quan
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Người báo cáo *"
                value={formData.reporter_id}
                onChange={(e) => onChange("reporter_id", e.target.value)}
                options={residentOptions}
                required
              />
              <Select
                label="Người xử lý"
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
              Phân loại
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Mức độ ưu tiên *"
                value={formData.priority}
                onChange={(e) => onChange("priority", e.target.value)}
                options={priorityOptions}
                required
              />
              <Select
                label="Trạng thái *"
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
            Hủy
          </Button>
          <Button type="submit" leftIcon={<Save className="h-4 w-4" />} loading={isSubmitting}>
            Ghi nhận sự cố
          </Button>
        </div>
      </form>
    </div>
  );
}
