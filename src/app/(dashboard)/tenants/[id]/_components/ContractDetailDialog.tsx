"use client";

import { useState, useEffect } from "react";
import { X, Calendar, FileText, Shield, Download, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import { useGetContractById } from "@/api/endpoints/contracts";
import { useGetContractTypes } from "@/api/endpoints/contract-types";
import { useGetContractFiles } from "@/api/endpoints/contract-files";
import { useBatchLink } from "@/api/endpoints/files";
import { formatDate } from "@/lib/utils";
import {
  DEFAULT_CONTRACT_TYPES,
  getContractTypeLabelById,
  getContractTypeLabelByCode,
} from "@/lib/types/contract-types";
import { toast } from "@/lib/utils/toast";
import type { ContractDetailDialogProps, InfoRowProps } from "../_types";

function InfoRow({ icon: Icon, label, value }: InfoRowProps) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 h-4 w-4 text-gray-400" />
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-900">{value || "-"}</p>
      </div>
    </div>
  );
}

export function ContractDetailDialog({
  contractId,
  onClose,
  onEdit,
}: ContractDetailDialogProps) {
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});

  const { data: contractData, isLoading: contractLoading } = useGetContractById(contractId);
  const { data: contractTypesData } = useGetContractTypes(undefined, {
    query: {
      staleTime: 5 * 60 * 1000,
      retry: false,
    },
  });
  const contractTypes = contractTypesData?.data?.rows?.length
    ? contractTypesData.data.rows
    : DEFAULT_CONTRACT_TYPES;

  const { data: filesData, isLoading: filesLoading } = useGetContractFiles({
    filters: `contract_id==${contractId}`,
    page: 1,
    pageSize: 100,
  });

  const batchLinkMutation = useBatchLink();

  useEffect(() => {
    const fetchFileUrls = async () => {
      // API returns rows, not items
      const contractFiles = filesData?.data as unknown as {
        rows?: Array<{
          id: string;
          contract_id: string;
          file_id: string;
        }>;
      };

      if (contractFiles?.rows && contractFiles.rows.length > 0) {
        const fileIds = contractFiles.rows.map((file) => file.file_id);

        try {
          const response = await batchLinkMutation.mutateAsync({
            data: {
              file_ids: fileIds,
              mode: "view",
            },
          });

          const urlMap: Record<string, string> = {};
          if (response.data) {
            response.data.forEach((item) => {
              if (item.fallback_endpoint) {
                urlMap[item.file_id] = item.fallback_endpoint;
              }
            });
          }
          setFileUrls(urlMap);
        } catch (error: unknown) {
          toast.apiError(error, "Có lỗi xảy ra khi lấy tệp đính kèm");
        }
      }
    };

    fetchFileUrls();
  }, [filesData, batchLinkMutation]);

  if (contractLoading) {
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

  const contract = contractData.data;
  const isExpired = contract.expiry_date && new Date(contract.expiry_date) < new Date();

  const contractTypeLabel = (contract as { contract_type_id?: string | null }).contract_type_id
    ? getContractTypeLabelById(
        (contract as { contract_type_id?: string | null }).contract_type_id || "",
        contractTypes,
      )
    : getContractTypeLabelByCode(
        (contract as { contract_type?: string | null }).contract_type || "other",
      );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {contract.contract_name || contract.contract_number}
            </h2>
            <p className="text-sm text-gray-500">{contractTypeLabel}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isExpired ? "default" : "secondary"}>
              {isExpired ? "Hết hạn" : "Còn hiệu lực"}
            </Badge>
            <Button variant="outline" size="sm" onClick={onEdit}>
              Chỉnh sửa
            </Button>
            <button onClick={onClose} className="rounded-md p-2 hover:bg-gray-100">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6">
          {/* Contract Details */}
          <Card>
            <CardHeader>
              <CardTitle>Chi tiết hợp đồng</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoRow
                  icon={FileText}
                  label="Số hợp đồng"
                  value={contract.contract_number}
                />
                <InfoRow icon={FileText} label="Tên hợp đồng" value={contract.contract_name} />
                <InfoRow icon={FileText} label="Loại hợp đồng" value={contractTypeLabel} />
                {contract.signed_date && (
                  <InfoRow
                    icon={Calendar}
                    label="Ngày ký"
                    value={formatDate(contract.signed_date)}
                  />
                )}
                {contract.expiry_date && (
                  <InfoRow
                    icon={Calendar}
                    label="Ngày hết hạn"
                    value={formatDate(contract.expiry_date)}
                  />
                )}
                {contract.payment_day && (
                  <InfoRow
                    icon={Calendar}
                    label="Ngày thanh toán"
                    value={`Ngày ${contract.payment_day} hàng tháng`}
                  />
                )}
              </div>
              {contract.description && (
                <div className="mt-4">
                  <p className="text-xs text-gray-500">Mô tả</p>
                  <p className="mt-1 text-sm text-gray-700">{contract.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Financial Information */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin tài chính</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {contract.rent_amount && (
                  <InfoRow
                    icon={Shield}
                    label="Tiền thuê/tháng"
                    value={`${Number(contract.rent_amount).toLocaleString("vi-VN")}đ`}
                  />
                )}
                {contract.deposit_amount && (
                  <InfoRow
                    icon={Shield}
                    label="Tiền cọc"
                    value={`${Number(contract.deposit_amount).toLocaleString("vi-VN")}đ`}
                  />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Contract Files */}
          <Card>
            <CardHeader>
              <CardTitle>Tài liệu đính kèm</CardTitle>
            </CardHeader>
            <CardContent>
              {filesLoading ? (
                <div className="relative py-12">
                  <Spinner />
                </div>
              ) : (
                (() => {
                  const contractFiles = filesData?.data as unknown as {
                    rows?: Array<{
                      id: string;
                      contract_id: string;
                      file_id: string;
                    }>;
                  };

                  if (!contractFiles?.rows || contractFiles.rows.length === 0) {
                    return (
                      <div className="flex flex-col items-center justify-center py-8">
                        <FileText className="h-12 w-12 text-gray-300" />
                        <p className="mt-2 text-sm text-gray-500">Chưa có tài liệu đính kèm</p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {contractFiles.rows.map((file) => {
                        const fileUrl = fileUrls[file.file_id];
                        const isPdf = fileUrl?.toLowerCase().includes(".pdf");

                        return (
                          <div
                            key={file.id}
                            className="flex flex-col gap-2 rounded-lg border border-gray-200 p-4"
                          >
                            {fileUrl && !isPdf ? (
                              <div className="aspect-video overflow-hidden rounded-md bg-gray-100">
                                <img
                                  src={fileUrl}
                                  alt="Contract file"
                                  className="h-full w-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.src =
                                      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23f3f4f6' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af'%3EError%3C/text%3E%3C/svg%3E";
                                  }}
                                />
                              </div>
                            ) : (
                              <div className="flex aspect-video items-center justify-center rounded-md bg-gray-100">
                                <FileText className="h-12 w-12 text-gray-400" />
                              </div>
                            )}
                            <div className="flex flex-col gap-2">
                              {fileUrl && (
                                <>
                                  <a
                                    href={fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full"
                                  >
                                    <Button variant="outline" size="sm" className="w-full">
                                      <Eye className="mr-2 h-4 w-4" />
                                      Xem
                                    </Button>
                                  </a>
                                  <a
                                    href={fileUrl.replace("mode=view", "mode=download")}
                                    download
                                    className="w-full"
                                  >
                                    <Button variant="outline" size="sm" className="w-full">
                                      <Download className="mr-2 h-4 w-4" />
                                      Tải xuống
                                    </Button>
                                  </a>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
