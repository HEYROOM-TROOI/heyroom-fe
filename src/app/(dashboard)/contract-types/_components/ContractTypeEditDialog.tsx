"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGetContractTypeById, useUpdateContractType } from "@/api/endpoints/contract-types";
import { toast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";
import { useInvalidate } from "@/lib/query";
import {
  contractTypeSchema,
  type ContractTypeFormValues,
} from "@/lib/validations/contract-type";

interface ContractTypeEditDialogProps {
  contractTypeId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ContractTypeEditDialog({
  contractTypeId,
  onClose,
  onSuccess,
}: ContractTypeEditDialogProps) {
  const invalidate = useInvalidate();
  const { data, isLoading } = useGetContractTypeById(contractTypeId);
  const updateContractTypeMutation = useUpdateContractType();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContractTypeFormValues>({
    resolver: zodResolver(contractTypeSchema),
  });

  useEffect(() => {
    if (data?.data) {
      reset({
        code: data.data.code,
        nameVi: data.data.name_vi,
        nameEn: data.data.name_en ?? "",
        description: data.data.description ?? "",
      });
    }
  }, [data, reset]);

  const onSubmit = async (values: ContractTypeFormValues) => {
    try {
      await updateContractTypeMutation.mutateAsync({
        id: contractTypeId,
        data: {
          code: values.code,
          name_vi: values.nameVi,
          name_en: values.nameEn,
          description: values.description,
        },
      });

      toast.success("Cập nhật loại hợp đồng thành công");
      await invalidate.resource("contractTypes", contractTypeId);
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.apiError(error, "Có lỗi xảy ra khi cập nhật loại hợp đồng");
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="relative w-full max-w-2xl rounded-lg bg-white p-6">
          <Spinner />
        </div>
      </div>
    );
  }

  if (!data?.data) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="w-full max-w-2xl rounded-lg bg-white p-6">
          <p className="text-center text-sm text-gray-500">Không tìm thấy loại hợp đồng</p>
          <div className="mt-4 flex justify-center">
            <Button variant="outline" onClick={onClose}>
              Đóng
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Chỉnh sửa loại hợp đồng</h2>
            <p className="text-sm text-gray-500">{data.data.code}</p>
          </div>
          <button onClick={onClose} className="rounded-md p-2 hover:bg-gray-100">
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
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button
              type="submit"
              loading={isSubmitting}
              leftIcon={<Save className="h-4 w-4" />}
            >
              Lưu thay đổi
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
