"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCreateContractType } from "@/api/endpoints/contract-types";
import { toast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";
import { useInvalidate } from "@/lib/query";
import { useAuthStore } from "@/lib/stores";
import {
  contractTypeSchema,
  type ContractTypeFormValues,
} from "@/lib/validations/contract-type";

interface ContractTypeCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const DEFAULT_VALUES: ContractTypeFormValues = {
  code: "",
  nameVi: "",
  nameEn: "",
  description: "",
};

export function ContractTypeCreateDialog({
  open,
  onOpenChange,
  onSuccess,
}: ContractTypeCreateDialogProps) {
  const isAdmin = useAuthStore(
    (state) => state.user?.roles?.includes("admin") ?? state.user?.role === "admin",
  );
  const invalidate = useInvalidate();
  const createContractTypeMutation = useCreateContractType();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContractTypeFormValues>({
    resolver: zodResolver(contractTypeSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (open) {
      reset(DEFAULT_VALUES);
    }
  }, [open, reset]);

  const onSubmit = async (values: ContractTypeFormValues) => {
    try {
      await createContractTypeMutation.mutateAsync({
        data: {
          code: values.code,
          name_vi: values.nameVi,
          name_en: values.nameEn,
          description: values.description,
        },
      });

      toast.success("Tạo loại hợp đồng thành công");
      await invalidate.resource("contractTypes");
      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      toast.apiError(error, "Có lỗi xảy ra khi tạo loại hợp đồng");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Thêm loại hợp đồng</h2>
            <p className="text-sm text-gray-500">
              {isAdmin
                ? "Tạo mẫu hợp đồng dùng chung trên nền tảng."
                : "Tạo mẫu riêng để dùng trong các hợp đồng thuộc cơ sở của bạn."}
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-md p-2 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin loại hợp đồng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Mã <span className="text-red-500">*</span>
                </label>
                <Input
                  {...register("code")}
                  placeholder="VD: short_term"
                  error={errors.code?.message}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tên tiếng Việt <span className="text-red-500">*</span>
                </label>
                <Input
                  {...register("nameVi")}
                  placeholder="Nhập tên tiếng Việt"
                  error={errors.nameVi?.message}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tên tiếng Anh <span className="text-red-500">*</span>
                </label>
                <Input
                  {...register("nameEn")}
                  placeholder="Enter English name"
                  error={errors.nameEn?.message}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Mô tả <span className="text-red-500">*</span>
                </label>
                <textarea
                  {...register("description")}
                  rows={3}
                  className={cn(
                    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm",
                    "focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none",
                    errors.description &&
                      "border-red-500 focus:border-red-500 focus:ring-red-500",
                  )}
                  placeholder="Nhập mô tả"
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              loading={isSubmitting}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Tạo mới
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
