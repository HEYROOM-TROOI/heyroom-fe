"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  LocationCascadeFilter,
  EMPTY_LOCATION_VALUE,
  type LocationCascadeValue,
} from "@/components/filters/location-cascade-filter";
import { Spinner } from "@/components/ui";
import { useGetBillById, useUpdateBill } from "@/api/endpoints/bills";
import { useGetRoomById } from "@/api/endpoints/rooms";
import { useGetApartmentById } from "@/api/endpoints/apartments";
import { useGetResidents } from "@/api/endpoints/residents";
import { billEditSchema, type BillEditFormValues } from "@/lib/validations/bill";
import { toast } from "@/lib/utils/toast";
import { formatCurrency } from "@/lib/utils";
import { useInvalidate } from "@/lib/query";

interface Props {
  billId: string;
}

const STATUS_OPTIONS = [
  { value: "draft", label: "Nháp" },
  { value: "pending", label: "Chờ thanh toán" },
  { value: "overdue", label: "Quá hạn" },
  { value: "paid", label: "Đã thanh toán" },
];

const PAYMENT_METHOD_OPTIONS = [
  { value: "", label: "— Chưa chọn —" },
  { value: "cash", label: "Tiền mặt" },
  { value: "bank_transfer", label: "Chuyển khoản" },
  { value: "card", label: "Thẻ" },
];

export function BillEditForm({ billId }: Props) {
  const router = useRouter();
  const invalidate = useInvalidate();

  const [location, setLocation] = useState<LocationCascadeValue>(EMPTY_LOCATION_VALUE);
  const [residentSearch, setResidentSearch] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<BillEditFormValues>({
    resolver: zodResolver(billEditSchema),
    defaultValues: {
      room_id: "",
      resident_id: "",
      billing_period: "",
      due_date: "",
      payment_method: "",
      notes: "",
      total_amount: 0,
      status: "pending",
    },
  });

  const residentId = watch("resident_id");
  const status = watch("status");
  const paymentMethod = watch("payment_method") ?? "";

  // Load bill detail
  const { data: billData, isLoading: isLoadingBill } = useGetBillById(billId);
  const bill = billData?.data;

  // Derive apartment_id from room (for cascade prefill)
  const { data: roomDetail } = useGetRoomById(bill?.room_id ?? "", {
    query: { enabled: !!bill?.room_id },
  });
  const apartmentIdFromRoom = roomDetail?.data?.property_id ?? "";

  // Derive building_id from apartment
  const { data: apartmentDetail } = useGetApartmentById(apartmentIdFromRoom, {
    query: { enabled: !!apartmentIdFromRoom },
  });
  const buildingIdFromApartment = apartmentDetail?.data?.building_id ?? "";

  // Reset form once when bill loads
  const [isFormReady, setIsFormReady] = useState(false);
  useEffect(() => {
    if (!bill || isFormReady) return;
    reset({
      room_id: bill.room_id,
      resident_id: bill.resident_id,
      billing_period: bill.billing_period,
      due_date: bill.due_date,
      payment_method: bill.payment_method ?? "",
      notes: bill.notes ?? "",
      total_amount: bill.total_amount ?? 0,
      status: (bill.status as BillEditFormValues["status"]) ?? "pending",
    });
    setIsFormReady(true);
  }, [bill, reset, isFormReady]);

  // Prefill cascade once we know building/apartment from the loaded room
  useEffect(() => {
    if (!bill?.room_id) return;
    if (!apartmentIdFromRoom || !buildingIdFromApartment) return;
    setLocation((prev) => {
      if (prev.roomId === bill.room_id) return prev;
      return {
        buildingId: buildingIdFromApartment,
        apartmentId: apartmentIdFromRoom,
        roomId: bill.room_id,
        bedId: "",
      };
    });
  }, [bill?.room_id, apartmentIdFromRoom, buildingIdFromApartment]);

  // Resident options scoped to the selected room
  const residentFilters = useMemo(() => {
    const parts: string[] = ["deleted_at==null"];
    if (location.roomId) parts.push(`room_id==${location.roomId}`);
    if (residentSearch.trim())
      parts.push(`full_name|phone|id_number@=${residentSearch.trim()}`);
    return parts.join(",");
  }, [location.roomId, residentSearch]);

  const { data: residentsData, isFetching: isResidentsFetching } = useGetResidents(
    {
      page: 1,
      pageSize: 50,
      filters: residentFilters,
      sortOrder: "desc",
      sortField: "created_at",
    },
    { query: { enabled: !!location.roomId } },
  );

  const residentOptions = useMemo(() => {
    const rows = residentsData?.data?.rows ?? [];
    const opts = rows.map((r) => ({
      value: r.id,
      label: r.full_name,
      description: r.phone || r.id_number || undefined,
    }));
    // Make sure the currently selected resident shows up even if not in the latest page
    if (residentId && bill?.resident_full_name && !opts.some((o) => o.value === residentId)) {
      opts.unshift({
        value: residentId,
        label: bill.resident_full_name,
        description: bill.resident_phone ?? undefined,
      });
    }
    return opts;
  }, [residentsData, residentId, bill?.resident_full_name, bill?.resident_phone]);

  const handleLocationChange = (next: LocationCascadeValue) => {
    setLocation(next);
    if (next.roomId !== location.roomId) {
      setValue("room_id", next.roomId, { shouldDirty: true, shouldValidate: true });
      setValue("resident_id", "", { shouldDirty: true, shouldValidate: false });
    }
  };

  const updateBillMutation = useUpdateBill({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật hóa đơn thành công");
        await invalidate.resource("bills", billId);
        router.push(`/bills/${billId}`);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật hóa đơn");
      },
    },
  });

  const onSubmit = (values: BillEditFormValues) => {
    updateBillMutation.mutate({
      id: billId,
      data: {
        room_id: values.room_id,
        resident_id: values.resident_id,
        billing_period: values.billing_period,
        due_date: values.due_date,
        payment_method: values.payment_method || undefined,
        notes: values.notes || undefined,
        total_amount: values.total_amount,
        status: values.status,
      },
    });
  };

  if (isLoadingBill || !isFormReady || !bill) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Chỉnh sửa hóa đơn" description="Đang tải dữ liệu..." />
        <div className="relative py-16">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <PageHeader
        title={`Chỉnh sửa hóa đơn ${bill.code}`}
        description={`Kỳ ${bill.billing_period} · ${bill.room_name ?? "—"} · ${bill.building_name ?? "—"}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href={`/bills/${billId}`}>
              <Button
                type="button"
                variant="outline"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
              >
                Hủy
              </Button>
            </Link>
            <Button
              type="submit"
              leftIcon={<Save className="h-4 w-4" />}
              loading={isSubmitting || updateBillMutation.isPending}
              disabled={!isDirty}
            >
              Lưu thay đổi
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Vị trí & cư dân</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-foreground mb-1.5 text-sm font-medium">
                    Vị trí <span className="text-destructive">*</span>
                  </p>
                  <LocationCascadeFilter
                    value={location}
                    onChange={handleLocationChange}
                    levels={["building", "apartment", "room"]}
                    mode="select"
                    required
                    selectClassName="w-full sm:w-56"
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                  />
                  {errors.room_id && (
                    <p className="text-destructive mt-1 text-xs">{errors.room_id.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SearchableSelect
                    label="Cư dân"
                    required
                    options={residentOptions}
                    value={residentId}
                    onValueChange={(v) =>
                      setValue("resident_id", v, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    onSearchChange={setResidentSearch}
                    isLoading={isResidentsFetching}
                    placeholder={location.roomId ? "Chọn cư dân" : "Chọn phòng trước"}
                    searchPlaceholder="Tìm theo tên, SĐT, CCCD..."
                    emptyText={
                      location.roomId ? "Phòng này chưa có cư dân" : "Hãy chọn phòng trước"
                    }
                    disabled={!location.roomId}
                    error={errors.resident_id?.message}
                    clearable={false}
                  />
                  <Input
                    label="Kỳ thanh toán *"
                    type="month"
                    error={errors.billing_period?.message}
                    {...register("billing_period")}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin hóa đơn</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="flex flex-col gap-4">
                <Input
                  label="Hạn thanh toán *"
                  type="date"
                  error={errors.due_date?.message}
                  {...register("due_date")}
                />
                <Input
                  label="Tổng tiền *"
                  type="number"
                  min={0}
                  step={1000}
                  error={errors.total_amount?.message}
                  {...register("total_amount", { valueAsNumber: true })}
                />
                <p className="text-muted-foreground -mt-2 text-xs">
                  {formatCurrency(watch("total_amount") || 0)}
                </p>
                <Select
                  label="Phương thức thanh toán"
                  options={PAYMENT_METHOD_OPTIONS}
                  value={paymentMethod}
                  onValueChangeSync={(v) =>
                    setValue("payment_method", v, { shouldDirty: true })
                  }
                />
                <Select
                  label="Trạng thái *"
                  options={STATUS_OPTIONS}
                  value={status}
                  onValueChangeSync={(v) =>
                    setValue("status", v as BillEditFormValues["status"], {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  error={errors.status?.message}
                  required
                />
                <Textarea
                  label="Ghi chú"
                  placeholder="Ghi chú thêm cho hóa đơn..."
                  rows={3}
                  {...register("notes")}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <input type="hidden" {...register("room_id")} />
      <input type="hidden" {...register("resident_id")} />
    </form>
  );
}
