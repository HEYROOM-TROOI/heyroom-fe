"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2, Save, Send } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  LocationCascadeFilter,
  EMPTY_LOCATION_VALUE,
  type LocationCascadeValue,
} from "@/components/filters/location-cascade-filter";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useCreateBill } from "@/api/endpoints/bills";
import type { BillItem } from "@/api/models";
import { useGetResidents } from "@/api/endpoints/residents";
import { useInvalidate } from "@/lib/query";
import type { LineItem } from "@/app/(dashboard)/bills/_types";
export function BillCreateForm() {
  const router = useRouter();
  const invalidate = useInvalidate();

  const [location, setLocation] = useState<LocationCascadeValue>(EMPTY_LOCATION_VALUE);
  const [residentId, setResidentId] = useState("");
  const [residentSearch, setResidentSearch] = useState("");
  const [billingPeriod, setBillingPeriod] = useState("2025-04");
  const [dueDate, setDueDate] = useState("2025-04-30");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [notes, setNotes] = useState("");

  const [items, setItems] = useState<LineItem[]>([
    { id: "1", name: "Tiền thuê phòng", quantity: 1, unitPrice: 2500000 },
    { id: "2", name: "Phí dịch vụ", quantity: 1, unitPrice: 200000 },
  ]);

  const residentFilters = useMemo(() => {
    const parts: string[] = ["deleted_at==null"];
    if (location.roomId) parts.push(`room_id==${location.roomId}`);
    if (residentSearch.trim()) parts.push(`full_name|phone|id_card@=${residentSearch.trim()}`);
    return parts.join(",");
  }, [location.roomId, residentSearch]);

  const { data: residentsData, isFetching: isResidentsFetching } = useGetResidents({
    page: 1,
    pageSize: 50,
    filters: residentFilters,
    sortOrder: "desc",
    sortField: "created_at",
  });

  const createBillMutation = useCreateBill({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo hóa đơn thành công");
        await invalidate.resource("bills");
        router.push("/bills");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi tạo hóa đơn");
      },
    },
  });

  const addItem = () =>
    setItems((prev) => [
      ...prev,
      { id: Date.now().toString(), name: "", quantity: 1, unitPrice: 0 },
    ]);

  const removeItem = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  const updateItem = (id: string, field: keyof LineItem, value: string | number) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, [field]: value } : i)));

  const total = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

  const handleLocationChange = (next: LocationCascadeValue) => {
    setLocation(next);
    if (next.roomId !== location.roomId) {
      setResidentId("");
    }
  };

  const handleSubmit = (status: "draft" | "pending") => {
    if (!location.roomId || !residentId || !billingPeriod || !dueDate) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }

    const validItems = items.filter((i) => i.name.trim() !== "");
    if (validItems.length === 0) {
      toast.error("Vui lòng thêm ít nhất một khoản phí");
      return;
    }

    createBillMutation.mutate({
      data: {
        room_id: location.roomId,
        resident_id: residentId,
        billing_period: billingPeriod,
        due_date: dueDate,
        payment_method: paymentMethod,
        notes: notes || undefined,
        total_amount: total,
        status,
        bill_items: validItems.map((i) => ({
          fee_name: i.name,
          quantity: i.quantity,
          unit_price: i.unitPrice,
        })) as unknown as BillItem[],
      },
    });
  };

  const residentOptions = useMemo(
    () =>
      (residentsData?.data?.rows ?? []).map((r) => ({
        value: r.id,
        label: r.full_name,
        description: r.phone || r.id_card || undefined,
      })),
    [residentsData],
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tạo hóa đơn"
        description="Tạo hóa đơn thủ công hoặc theo kỳ"
        actions={
          <div className="flex items-center gap-2">
            <Link href="/bills">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Hủy
              </Button>
            </Link>
            <Button
              variant="secondary"
              leftIcon={<Save className="h-4 w-4" />}
              onClick={() => handleSubmit("draft")}
              loading={createBillMutation.isPending}
            >
              Lưu nháp
            </Button>
            <Button
              leftIcon={<Send className="h-4 w-4" />}
              onClick={() => handleSubmit("pending")}
              loading={createBillMutation.isPending}
            >
              Phát hành
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cư dân</CardTitle>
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
                    selectClassName="w-full sm:w-50"
                    className="gird grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SearchableSelect
                    label="Cư dân"
                    required
                    options={residentOptions}
                    value={residentId}
                    onValueChange={setResidentId}
                    onSearchChange={setResidentSearch}
                    isLoading={isResidentsFetching}
                    placeholder={location.roomId ? "Chọn cư dân" : "Chọn phòng để xem cư dân"}
                    searchPlaceholder="Tìm theo tên, SĐT, CCCD..."
                    emptyText={
                      location.roomId ? "Phòng này chưa có cư dân" : "Hãy chọn phòng trước"
                    }
                    disabled={!location.roomId}
                    clearable={false}
                  />
                  <Input
                    label="Kỳ thanh toán"
                    type="month"
                    value={billingPeriod}
                    onChange={(e) => setBillingPeriod(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Các khoản phí</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={addItem}
                >
                  Thêm dòng
                </Button>
              </div>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 uppercase">
                  <div className="col-span-5">Tên khoản</div>
                  <div className="col-span-2 text-right">Số lượng</div>
                  <div className="col-span-3 text-right">Đơn giá</div>
                  <div className="col-span-2" />
                </div>

                {items.map((item) => (
                  <div key={item.id} className="grid grid-cols-12 items-center gap-2">
                    <input
                      className="col-span-5 rounded border border-gray-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                      value={item.name}
                      placeholder="Tên khoản phí"
                      onChange={(e) => updateItem(item.id, "name", e.target.value)}
                    />
                    <input
                      className="col-span-2 rounded border border-gray-300 px-3 py-1.5 text-right text-sm focus:border-blue-500 focus:outline-none"
                      type="number"
                      value={item.quantity}
                      min={1}
                      onChange={(e) => updateItem(item.id, "quantity", Number(e.target.value))}
                    />
                    <input
                      className="col-span-3 rounded border border-gray-300 px-3 py-1.5 text-right text-sm focus:border-blue-500 focus:outline-none"
                      type="number"
                      value={item.unitPrice}
                      min={0}
                      onChange={(e) =>
                        updateItem(item.id, "unitPrice", Number(e.target.value))
                      }
                    />
                    <button
                      onClick={() => removeItem(item.id)}
                      className="col-span-2 flex justify-center text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                <div className="mt-2 border-t border-gray-200 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Tổng cộng</span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatCurrency(total)}
                    </span>
                  </div>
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
                  label="Hạn thanh toán"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
                <Select
                  label="Phương thức thanh toán"
                  options={[
                    { value: "cash", label: "Tiền mặt" },
                    { value: "transfer", label: "Chuyển khoản" },
                    { value: "any", label: "Tất cả" },
                  ]}
                  value={paymentMethod}
                  onValueChange={setPaymentMethod}
                />
                <Textarea
                  label="Ghi chú"
                  placeholder="Ghi chú thêm cho hóa đơn..."
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tóm tắt</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="flex flex-col gap-2">
                {items.map((i) => (
                  <div key={i.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">{i.name || "—"}</span>
                    <span>{formatCurrency(i.quantity * i.unitPrice)}</span>
                  </div>
                ))}
                <div className="mt-2 flex justify-between border-t border-gray-200 pt-2 font-semibold">
                  <span>Tổng</span>
                  <span className="text-blue-600">{formatCurrency(total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
