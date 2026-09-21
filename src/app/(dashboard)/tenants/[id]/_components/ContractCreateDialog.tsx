"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCreateContract } from "@/api/endpoints/contracts";
import { useGetContractTypes } from "@/api/endpoints/contract-types";
import { useUploadMultipleFiles } from "@/api/endpoints/files";
import { useCreateContractFile } from "@/api/endpoints/contract-files";
import { toast } from "@/lib/utils/toast";
import { cn } from "@/lib/utils";
import { useInvalidate } from "@/lib/query";
import {
  contractTypesToSelectOptions,
  DEFAULT_CONTRACT_TYPES,
} from "@/lib/types/contract-types";
import { CONTRACT_STATUS_OPTIONS } from "@/lib/types/contract-status";
import {
  contractCreateSchema,
  type ContractCreateFormValues,
} from "@/lib/validations/contract";
import type { ContractCreateDialogProps } from "../_types";

const DEFAULT_VALUES: ContractCreateFormValues = {
  residentId: "",
  contractNumber: "",
  contractName: "",
  contractTypeId: "",
  description: "",
  rentAmount: "",
  depositAmount: "",
  paymentDay: "",
  signedDate: "",
  expiryDate: "",
  status: "draft",
  files: [],
};

export function ContractCreateDialog({
  open,
  onOpenChange,
  residentId,
  onSuccess,
}: ContractCreateDialogProps) {
  const invalidate = useInvalidate();
  const createContractMutation = useCreateContract();
  const { data: contractTypesData } = useGetContractTypes(undefined, {
    query: {
      staleTime: 5 * 60 * 1000,
      retry: false,
    },
  });
  const uploadMultipleFilesMutation = useUploadMultipleFiles();
  const createContractFileMutation = useCreateContractFile();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ContractCreateFormValues>({
    resolver: zodResolver(contractCreateSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const selectedFiles = watch("files");
  const contractTypeOptions = contractTypesToSelectOptions(
    contractTypesData?.data?.rows?.length
      ? contractTypesData.data.rows
      : DEFAULT_CONTRACT_TYPES,
  );

  useEffect(() => {
    register("files");
    register("residentId");
  }, [register]);

  useEffect(() => {
    if (open) {
      reset({ ...DEFAULT_VALUES, residentId });
    }
  }, [open, residentId, reset]);

  const onSubmit = async (values: ContractCreateFormValues) => {
    try {
      const response = await createContractMutation.mutateAsync({
        data: {
          resident_id: residentId,
          contract_number: values.contractNumber,
          contract_name: values.contractName || undefined,
          contract_type_id: values.contractTypeId,
          description: values.description || undefined,
          rent_amount: values.rentAmount ? Number(values.rentAmount) : undefined,
          deposit_amount: values.depositAmount ? Number(values.depositAmount) : undefined,
          payment_day: values.paymentDay ? Number(values.paymentDay) : undefined,
          signed_date: values.signedDate || undefined,
          expiry_date: values.expiryDate || undefined,
          status: values.status,
        },
      });

      const contractId = response.data?.id;
      if (!contractId) {
        throw new Error("Không nhận được ID hợp đồng");
      }

      if (values.files && values.files.length > 0) {
        const uploadResult = await uploadMultipleFilesMutation.mutateAsync({
          data: {
            files: values.files,
            title: "Tài liệu hợp đồng",
            description: `Tệp đính kèm cho hợp đồng ${values.contractNumber}`,
          },
        });

        const uploadedFiles = uploadResult.data ?? [];
        await Promise.all(
          uploadedFiles.map((file) =>
            createContractFileMutation.mutateAsync({
              data: {
                contract_id: contractId,
                file_ids: [file.id],
              },
            }),
          ),
        );
      }

      toast.success("Tạo hợp đồng thành công");
      // Refresh contracts list, contract files, and the file registry — the
      // create flow may have touched all three.
      await invalidate.resource(["contracts", "contractFiles", "files"]);
      onSuccess();
      onOpenChange(false);
    } catch (error: unknown) {
      toast.apiError(error, "Có lỗi xảy ra khi tạo hợp đồng");
    }
  };

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Tạo hợp đồng mới</h2>
            <p className="text-sm text-gray-500">Cư dân: {residentId}</p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-md p-2 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cơ bản</CardTitle>
            </CardHeader>
            <CardContent className="mt-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Mã hợp đồng <span className="text-red-500">*</span>
                  </label>
                  <Input
                    {...register("contractNumber")}
                    placeholder="Nhập mã hợp đồng"
                    error={errors.contractNumber?.message}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Tên hợp đồng
                  </label>
                  <Input
                    {...register("contractName")}
                    placeholder="Nhập tên hợp đồng"
                    error={errors.contractName?.message}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Loại hợp đồng <span className="text-red-500">*</span>
                  </label>
                  <Select
                    id="contractTypeId"
                    options={contractTypeOptions}
                    placeholder="-- Chọn loại hợp đồng --"
                    error={errors.contractTypeId?.message}
                    value={watch("contractTypeId")}
                    onChange={(e) => setValue("contractTypeId", e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Trạng thái
                  </label>
                  <Select
                    id="status"
                    options={CONTRACT_STATUS_OPTIONS.filter((o) => o.value !== "")}
                    placeholder="-- Chọn trạng thái --"
                    error={errors.status?.message}
                    value={watch("status") || "draft"}
                    onChange={(e) =>
                      setValue("status", e.target.value as ContractCreateFormValues["status"])
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Ngày ký <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="date"
                    {...register("signedDate")}
                    error={errors.signedDate?.message}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Ngày hết hạn <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="date"
                    {...register("expiryDate")}
                    error={errors.expiryDate?.message}
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Ngày thanh toán (1-31) <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="31"
                    {...register("paymentDay")}
                    placeholder="Nhập ngày thanh toán"
                    error={errors.paymentDay?.message}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Mô tả</label>
                <textarea
                  {...register("description")}
                  rows={3}
                  className={cn(
                    "w-full rounded-md border border-gray-300 px-3 py-2 text-sm",
                    "focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none",
                    errors.description &&
                      "border-red-500 focus:border-red-500 focus:ring-red-500",
                  )}
                  placeholder="Nhập mô tả hợp đồng"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Thông tin tài chính</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tiền thuê/tháng <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  min="0"
                  {...register("rentAmount")}
                  placeholder="VD: 5000000"
                  error={errors.rentAmount?.message}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tiền cọc <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  min="0"
                  {...register("depositAmount")}
                  placeholder="VD: 1000000"
                  error={errors.depositAmount?.message}
                  required
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tệp đính kèm (tuỳ chọn)</CardTitle>
            </CardHeader>
            <CardContent>
              <input
                type="file"
                multiple
                className="w-full text-sm"
                onChange={(event) => {
                  const files = event.target.files ? Array.from(event.target.files) : [];
                  setValue("files", files, { shouldValidate: true });
                }}
              />
              {selectedFiles && selectedFiles.length > 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  Đã chọn {selectedFiles.length} tệp
                </p>
              )}
              {errors.files && (
                <p className="mt-2 text-xs text-red-500">{errors.files.message}</p>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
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
              Tạo hợp đồng
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
