"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui";
import { useGetContractById, useUpdateContract } from "@/api/endpoints/contracts";
import { useGetContractTypes } from "@/api/endpoints/contract-types";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import {
  contractTypesToSelectOptions,
  DEFAULT_CONTRACT_TYPES,
} from "@/lib/types/contract-types";
import { CONTRACT_STATUS_OPTIONS } from "@/lib/types/contract-status";
import { contractEditSchema, type ContractEditFormValues } from "@/lib/validations/contract";
import { useGetContractTypeById } from "@/api/endpoints/contract-types";
import type { ContractType } from "@/lib/types/contract-types";
import type { ContractEditDialogProps } from "../_types";

export function ContractEditDialog({
  contractId,
  onClose,
  onSuccess,
}: ContractEditDialogProps) {
  const invalidate = useInvalidate();
  const { data: contractData, isLoading } = useGetContractById(contractId);
  const { data: contractTypesData } = useGetContractTypes(undefined, {
    query: {
      staleTime: 5 * 60 * 1000,
      retry: false,
    },
  });
  const { data: contractTypeData } = useGetContractTypeById(
    (contractData?.data as unknown as { contract_type_id?: string })?.contract_type_id || "",
    {
      query: {
        enabled: !!(contractData?.data as unknown as { contract_type_id?: string })
          ?.contract_type_id,
      },
    },
  );
  const updateContractMutation = useUpdateContract();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContractEditFormValues>({
    resolver: zodResolver(contractEditSchema),
  });

  const contractTypeOptions = contractTypesToSelectOptions(
    contractTypesData?.data?.rows?.length
      ? contractTypesData.data.rows
      : DEFAULT_CONTRACT_TYPES,
    contractTypeData?.data as ContractType | null | undefined,
  );

  useEffect(() => {
    if (contractData?.data && contractTypeData?.data) {
      const contract = contractData.data;
      reset({
        contractNumber: contract.contract_number,
        contractName: contract.contract_name || "",
        contractTypeId: (contractTypeData.data as ContractType).id,
        description: contract.description || "",
        rentAmount: contract.rent_amount?.toString() || "",
        depositAmount: contract.deposit_amount?.toString() || "",
        paymentDay: contract.payment_day?.toString() || "",
        signedDate: contract.signed_date || "",
        expiryDate: contract.expiry_date || "",
        status: ((contract as unknown as { status?: string }).status ||
          "draft") as ContractEditFormValues["status"],
        isPrimary: false,
      });
    }
  }, [contractData, contractTypeData, reset]);

  const onSubmit = async (values: ContractEditFormValues) => {
    try {
      await updateContractMutation.mutateAsync({
        id: contractId,
        data: {
          contract_number: values.contractNumber,
          contract_name: values.contractName || undefined,
          contract_type_id: values.contractTypeId,
          description: values.description || undefined,
          rent_amount: values.rentAmount ? parseFloat(values.rentAmount) : undefined,
          deposit_amount: values.depositAmount ? parseFloat(values.depositAmount) : undefined,
          payment_day: values.paymentDay ? parseInt(values.paymentDay) : undefined,
          signed_date: values.signedDate || undefined,
          expiry_date: values.expiryDate || undefined,
          status: values.status,
        },
      });

      toast.success("Cập nhật hợp đồng thành công");
      await invalidate.resource("contracts", contractId);
      onSuccess();
    } catch (error: unknown) {
      toast.apiError(error, "Có lỗi xảy ra khi cập nhật hợp đồng");
    }
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="relative w-full max-w-4xl rounded-lg bg-white p-6">
          <Spinner />
        </div>
      </div>
    );
  }

  if (!contractData?.data) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="w-full max-w-4xl rounded-lg bg-white p-6">
          <p className="text-center text-sm text-gray-500">Không tìm thấy hợp đồng</p>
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
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Chỉnh sửa hợp đồng</h2>
            <p className="text-sm text-gray-500">{contractData.data.contract_number}</p>
          </div>
          <button onClick={onClose} className="rounded-md p-2 hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6">
          {/* Basic Information */}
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
                      setValue("status", e.target.value as ContractEditFormValues["status"])
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Ngày ký
                  </label>
                  <Input
                    type="date"
                    {...register("signedDate")}
                    error={errors.signedDate?.message}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Ngày hết hạn
                  </label>
                  <Input
                    type="date"
                    {...register("expiryDate")}
                    error={errors.expiryDate?.message}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Ngày thanh toán (1-31)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="31"
                    {...register("paymentDay")}
                    placeholder="Nhập ngày thanh toán"
                    error={errors.paymentDay?.message}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Mô tả</label>
                <textarea
                  {...register("description")}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  rows={3}
                  placeholder="Nhập mô tả hợp đồng"
                />
              </div>
            </CardContent>
          </Card>

          {/* Financial Information */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin tài chính</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Giá thuê (VNĐ)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="1000"
                    {...register("rentAmount")}
                    placeholder="Nhập giá thuê"
                    error={errors.rentAmount?.message}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Tiền cọc (VNĐ)
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="1000"
                    {...register("depositAmount")}
                    placeholder="Nhập tiền cọc"
                    error={errors.depositAmount?.message}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
