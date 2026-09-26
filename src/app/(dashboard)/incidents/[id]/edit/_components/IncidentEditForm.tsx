"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { Save, X, Edit } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, type SelectOption } from "@/components/ui/select";
import { Spinner } from "@/components/ui";
import { toast } from "@/lib/utils/toast";
import { useGetIncidentById, useUpdateIncident } from "@/api/endpoints/incidents";
import { useGetIncidentTypes } from "@/api/endpoints/incident-types";
import { useGetResidents } from "@/api/endpoints/residents";
import { useGetTechnicians } from "@/api/endpoints/technicians";
import { useGetBuildings } from "@/api/endpoints/buildings";
import { useGetApartments } from "@/api/endpoints/apartments";
import { useGetRooms } from "@/api/endpoints/rooms";
import { useInvalidate } from "@/lib/query";
import type { IncidentEditFormProps, IncidentFormData } from "../_types";

const statusOptions = [
  { value: "new", label: "Mới" },
  { value: "assigned", label: "Đã phân công" },
  { value: "in_progress", label: "Đang xử lý" },
  { value: "pending_material", label: "Chờ vật tư" },
  { value: "completed", label: "Hoàn thành" },
  { value: "cancelled", label: "Đã hủy" },
  { value: "on_hold", label: "Tạm dừng" },
];

const priorityOptions = [
  { value: "low", label: "Thấp" },
  { value: "medium", label: "Trung bình" },
  { value: "high", label: "Cao" },
  { value: "urgent", label: "Khẩn cấp" },
];

export function IncidentEditForm({ incidentId, mode = "edit" }: IncidentEditFormProps) {
  const router = useRouter();
  const invalidate = useInvalidate();
  const isViewMode = mode === "view";

  const [selectedBuildingId, setSelectedBuildingId] = useState<string>("");
  const [selectedApartmentId, setSelectedApartmentId] = useState<string>("");

  const { data: incidentData, isLoading: isLoadingIncident } = useGetIncidentById(incidentId);
  const incident = incidentData?.data;

  const { data: typesData } = useGetIncidentTypes({
    filters: "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const { data: residentsData } = useGetResidents({
    filters: "deleted_at==null,status==active",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const { data: techniciansData } = useGetTechnicians({
    filters: "deleted_at==null,status==active",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const { data: buildingsData } = useGetBuildings({
    filters: "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const { data: apartmentsData } = useGetApartments({
    filters: selectedBuildingId
      ? `deleted_at==null,building_id==${selectedBuildingId}`
      : "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const { data: roomsData } = useGetRooms({
    filters: selectedApartmentId
      ? `deleted_at==null,apartment_id==${selectedApartmentId}`
      : "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<IncidentFormData>({
    defaultValues: {
      title: "",
      description: "",
      status: "new" as IncidentFormData["status"],
      priority: "medium" as IncidentFormData["priority"],
      type_id: "",
      reporter_id: "",
      technician_id: "",
      room_id: "",
      building_id: "",
      apartment_id: "",
      deadline: "",
    },
    shouldUnregister: false,
  });

  const watchBuildingId = watch("building_id");
  const watchApartmentId = watch("apartment_id");

  // Reset form khi incident data load xong
  useEffect(() => {
    // Đợi incident load xong
    if (!incident) return;

    // Đợi options load xong (types, residents, technicians)
    const typesLoaded = typesData?.data?.rows && typesData.data.rows.length > 0;
    const residentsLoaded = residentsData?.data?.rows && residentsData.data.rows.length > 0;
    const techniciansLoaded =
      techniciansData?.data?.rows && techniciansData.data.rows.length > 0;

    if (!typesLoaded || !residentsLoaded || !techniciansLoaded) return;

    // Tra cứu apartment_id và building_id từ room_id
    // API chỉ trả về room_id, không trả building_id/apartment_id
    let resolvedApartmentId = "";
    let resolvedBuildingId = "";

    if (incident.room_id) {
      const room = roomsData?.data?.rows?.find((r) => r.id === incident.room_id);
      if (room) {
        resolvedApartmentId = room.building_id ?? "";
        const apartment = apartmentsData?.data?.rows?.find(
          (a) => a.id === resolvedApartmentId,
        );
        if (apartment) {
          resolvedBuildingId = apartment.building_id;
        }
      }
    }

    // Set cascading state để enable dropdowns
    setSelectedBuildingId(resolvedBuildingId);
    setSelectedApartmentId(resolvedApartmentId);

    reset({
      title: incident.title || "",
      description: incident.description || "",
      status: (incident.status || "new") as IncidentFormData["status"],
      priority: (incident.priority || "medium") as IncidentFormData["priority"],
      type_id: incident.type_id || "",
      reporter_id: incident.reporter?.id || "",
      technician_id: incident.technician?.id || "",
      room_id: incident.room_id || "",
      building_id: resolvedBuildingId,
      apartment_id: resolvedApartmentId,
      deadline: incident.deadline ? incident.deadline.split("T")[0] : "",
    });
  }, [incident, reset, typesData, residentsData, techniciansData, roomsData, apartmentsData]);

  useEffect(() => {
    if (watchBuildingId !== selectedBuildingId) {
      setSelectedBuildingId(watchBuildingId || "");
      setValue("apartment_id", "");
      setValue("room_id", "");
      setSelectedApartmentId("");
    }
  }, [watchBuildingId, selectedBuildingId, setValue]);

  useEffect(() => {
    if (watchApartmentId !== selectedApartmentId) {
      setSelectedApartmentId(watchApartmentId || "");
      setValue("room_id", "");
    }
  }, [watchApartmentId, selectedApartmentId, setValue]);

  const updateIncidentMutation = useUpdateIncident({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật sự cố thành công");
        await invalidate.resource("incidents", incidentId);
        router.push(`/incidents/${incidentId}`);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật sự cố");
      },
    },
  });

  const onSubmit = async (data: IncidentFormData) => {
    try {
      await updateIncidentMutation.mutateAsync({
        id: incidentId,
        data: {
          title: data.title,
          description: data.description,
          status: data.status,
          priority: data.priority,
          type_id: data.type_id,
          reporter_id: data.reporter_id,
          technician_id: data.technician_id || undefined,
          room_id: data.room_id || undefined,
          // Note: building_id and apartment_id are not sent to API
          // They are only used for UI cascading dropdowns
        },
      });
    } catch (error: unknown) {
      toast.apiError(error, "Có lỗi xảy ra khi cập nhật sự cố");
    }
  };

  const handleCancel = () => {
    if (isViewMode) {
      router.push(`/incidents/${incidentId}/edit`);
    } else {
      router.push(`/incidents/${incidentId}`);
    }
  };

  if (isLoadingIncident) {
    return (
      <div className="relative py-12">
        <Spinner />
      </div>
    );
  }

  if (!incident) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500">Không tìm thấy sự cố</p>
        </CardContent>
      </Card>
    );
  }

  const typeOptions =
    typesData?.data?.rows?.map((type) => ({
      value: type.id,
      label: type.name,
    })) || [];

  const residentOptions =
    residentsData?.data?.rows
      ?.filter((r) => r.user_id != null)
      .map((resident) => ({
        value: resident.user_id!,
        label: resident.full_name,
      })) || [];

  const technicianOptions: SelectOption[] =
    techniciansData?.data?.rows?.map((tech) => ({
      value: tech.id,
      label: tech.full_name || "N/A",
    })) || [];

  const buildingOptions =
    buildingsData?.data?.rows?.map((building) => ({
      value: building.id,
      label: building.name,
    })) || [];

  const apartmentOptions =
    apartmentsData?.data?.rows?.map((apartment) => ({
      value: apartment.id,
      label: apartment.name,
    })) || [];

  const roomOptions =
    roomsData?.data?.rows?.map((room) => ({
      value: room.id,
      label: room.name,
    })) || [];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          leftIcon={isViewMode ? <Edit className="h-4 w-4" /> : <X className="h-4 w-4" />}
        >
          {isViewMode ? "Chỉnh sửa" : "Hủy"}
        </Button>
        {!isViewMode && (
          <Button
            type="submit"
            loading={updateIncidentMutation.isPending}
            leftIcon={<Save className="h-4 w-4" />}
          >
            Cập nhật
          </Button>
        )}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Thông tin cơ bản</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Tiêu đề <span className="text-red-500">*</span>
            </label>
            <Input
              {...register("title", { required: "Tiêu đề là bắt buộc" })}
              placeholder="Nhập tiêu đề sự cố"
              error={errors.title?.message}
              disabled={isViewMode}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Mô tả</label>
            <Textarea
              {...register("description")}
              placeholder="Nhập mô tả chi tiết"
              rows={4}
              disabled={isViewMode}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Trạng thái <span className="text-red-500">*</span>
              </label>
              <Controller
                name="status"
                control={control}
                rules={{ required: "Trạng thái là bắt buộc" }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    options={statusOptions}
                    disabled={isViewMode}
                    required
                  />
                )}
              />
              {errors.status && (
                <p className="mt-1 text-sm text-red-500">{errors.status.message}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Độ ưu tiên <span className="text-red-500">*</span>
              </label>
              <Controller
                name="priority"
                control={control}
                rules={{ required: "Độ ưu tiên là bắt buộc" }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    options={priorityOptions}
                    disabled={isViewMode}
                    required
                  />
                )}
              />
              {errors.priority && (
                <p className="mt-1 text-sm text-red-500">{errors.priority.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Loại sự cố <span className="text-red-500">*</span>
            </label>
            <Controller
              name="type_id"
              control={control}
              rules={{ required: "Loại sự cố là bắt buộc" }}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onChange={(e) => field.onChange(e.target.value)}
                  options={typeOptions}
                  disabled={isViewMode}
                  required
                />
              )}
            />
            {errors.type_id && (
              <p className="mt-1 text-sm text-red-500">{errors.type_id.message}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Hạn xử lý</label>
            <Input type="date" {...register("deadline")} disabled={isViewMode} />
          </div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-2 gap-2">
        <Card>
          <CardHeader>
            <CardTitle>Người liên quan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Người báo cáo <span className="text-red-500">*</span>
              </label>
              <Controller
                name="reporter_id"
                control={control}
                rules={{ required: "Người báo cáo là bắt buộc" }}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    options={residentOptions}
                    disabled={isViewMode}
                    required
                  />
                )}
              />
              {errors.reporter_id && (
                <p className="mt-1 text-sm text-red-500">{errors.reporter_id.message}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Kỹ thuật viên
              </label>
              <Controller
                name="technician_id"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    options={[
                      { value: "", label: "-- Chọn kỹ thuật viên --" },
                      ...technicianOptions,
                    ]}
                    disabled={isViewMode}
                  />
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vị trí</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Tòa nhà</label>
              <Controller
                name="building_id"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    options={[{ value: "", label: "-- Chọn tòa nhà --" }, ...buildingOptions]}
                    disabled={isViewMode}
                  />
                )}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Căn hộ</label>
              <Controller
                name="apartment_id"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    options={[{ value: "", label: "-- Chọn căn hộ --" }, ...apartmentOptions]}
                    disabled={isViewMode || !selectedBuildingId}
                  />
                )}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">Phòng</label>
              <Controller
                name="room_id"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    options={[{ value: "", label: "-- Chọn phòng --" }, ...roomOptions]}
                    disabled={isViewMode || !selectedApartmentId}
                  />
                )}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
