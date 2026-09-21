"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { useCreateTechnician, useUpdateTechnician } from "@/api/endpoints/technicians";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

interface TechnicianFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  technicianId?: string;
  initialData?: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    email?: string | null;
    specialty?: string;
    status?: string;
    notes?: string | null;
  };
}

const statusOptions = [
  { value: "active", label: "Đang làm việc" },
  { value: "inactive", label: "Không hoạt động" },
  { value: "on_leave", label: "Nghỉ phép" },
  { value: "terminated", label: "Đã nghỉ việc" },
];

export function TechnicianFormDialog({
  open,
  onOpenChange,
  mode,
  technicianId,
  initialData,
}: TechnicianFormDialogProps) {
  const invalidate = useInvalidate();
  const getDefaultFormData = () => ({
    first_name: initialData?.first_name || "",
    last_name: initialData?.last_name || "",
    phone: initialData?.phone || "",
    email: initialData?.email || "",
    specialty: initialData?.specialty || "",
    status: initialData?.status || "active",
    notes: initialData?.notes || "",
  });

  const [formData, setFormData] = useState(getDefaultFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useCreateTechnician({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo kỹ thuật viên thành công");
        await invalidate.resource(["technicians"]);
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi tạo kỹ thuật viên");
      },
    },
  });

  const updateMutation = useUpdateTechnician({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật kỹ thuật viên thành công");
        await invalidate.resource(["technicians"]);
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật kỹ thuật viên");
      },
    },
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (mode === "create" && !formData.first_name.trim()) {
      newErrors.first_name = "Vui lòng nhập tên";
    }
    if (mode === "create" && !formData.phone.trim()) {
      newErrors.phone = "Vui lòng nhập số điện thoại";
    }
    if (mode === "edit" && !formData.specialty.trim()) {
      newErrors.specialty = "Vui lòng nhập chuyên môn";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (mode === "create") {
      await createMutation.mutateAsync({
        data: {
          first_name: formData.first_name,
          last_name: formData.last_name || undefined,
          phone: formData.phone,
          email: formData.email || null,
          specialty: formData.specialty,
          status: formData.status as "active" | "inactive" | "on_leave" | "terminated",
          notes: formData.notes || null,
        },
      });
    } else if (mode === "edit" && technicianId) {
      await updateMutation.mutateAsync({
        id: technicianId,
        data: {
          specialty: formData.specialty,
          status: formData.status as "active" | "inactive" | "on_leave" | "terminated",
          notes: formData.notes || null,
        },
      });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";
  const helperClass = "mt-1 text-xs text-gray-500";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={mode === "create" ? "Thêm kỹ thuật viên" : "Cập nhật kỹ thuật viên"}
        description={
          mode === "create"
            ? "Nhập thông tin để thêm kỹ thuật viên mới"
            : "Cập nhật thông tin chuyên môn và trạng thái"
        }
      >
        <form onSubmit={handleSubmit}>
          {mode === "create" && (
            <div className="mb-5">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">Thông tin cá nhân</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Tên <span className="text-error-500">*</span>
                  </label>
                  <Input
                    value={formData.first_name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, first_name: e.target.value }))
                    }
                    placeholder="Nhập tên"
                    error={errors.first_name}
                  />
                </div>
                <div>
                  <label className={labelClass}>Họ</label>
                  <Input
                    value={formData.last_name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, last_name: e.target.value }))
                    }
                    placeholder="Nhập họ"
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Số điện thoại <span className="text-error-500">*</span>
                  </label>
                  <Input
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="VD: 0901234567"
                    error={errors.phone}
                  />
                  <p className={helperClass}>Số điện thoại liên lạc của kỹ thuật viên</p>
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <Input
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="VD: nguyenvan@email.com"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mb-5">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              Chuyên môn và trạng thái
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Chuyên môn {mode === "edit" && <span className="text-error-500">*</span>}
                </label>
                <Input
                  value={formData.specialty}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, specialty: e.target.value }))
                  }
                  placeholder="VD: Điện, Ống nhiệt, Thợ nước"
                  error={errors.specialty}
                />
                <p className={helperClass}>Lĩnh vực kỹ thuật viên có thể xử lý</p>
              </div>

              <div>
                <label className={labelClass}>Trạng thái</label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="focus:border-brand-500 flex h-9 w-full appearance-none rounded-lg border border-gray-300 bg-white px-3 py-1 pr-8 text-sm text-gray-800 transition-colors focus:outline-none"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Ghi chú</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Nhập ghi chú về kỹ thuật viên (kỹ năng đặc biệt, kinh nghiệm, ...)"
                  rows={3}
                  className="focus:border-brand-500 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 transition-colors focus:outline-none"
                />
              </div>
            </div>
          </div>
        </form>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button size="sm" loading={isLoading} onClick={handleSubmit}>
            {mode === "create" ? "Thêm" : "Lưu thay đổi"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
