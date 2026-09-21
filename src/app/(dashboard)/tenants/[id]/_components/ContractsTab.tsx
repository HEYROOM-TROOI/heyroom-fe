"use client";

import { useState, useEffect } from "react";
import { FileText, Calendar, Shield, Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import {
  useGetContracts,
  useDeleteContract,
  useUpdateContract,
} from "@/api/endpoints/contracts";
import { useGetContractTypes } from "@/api/endpoints/contract-types";
import { formatDate } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import {
  DEFAULT_CONTRACT_TYPES,
  contractTypesToSelectOptions,
  getContractTypeLabelByCode,
  getContractTypeLabelById,
} from "@/lib/types/contract-types";
import { CONTRACT_STATUS_OPTIONS, CONTRACT_STATUS_CONFIG } from "@/lib/types/contract-status";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ContractDetailDialog } from "./ContractDetailDialog";
import { ContractEditDialog } from "./ContractEditDialog";
import { ContractCreateDialog } from "./ContractCreateDialog";
import type { ContractsTabProps, InfoRowProps } from "../_types";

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

export function ContractsTab({ tenantId }: ContractsTabProps) {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [contractTypeId, setContractTypeId] = useState("");
  const [status, setStatus] = useState("");
  const [selectedContractId, setSelectedContractId] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingContract, setDeletingContract] = useState<{
    id: string;
    number: string;
  } | null>(null);
  const [cancelDialog, setCancelDialog] = useState<{
    open: boolean;
    contractId: string;
    contractNumber: string;
    action: "request" | "approve" | "reject";
  } | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const pageSize = 5;
  const invalidate = useInvalidate();

  const deleteContractMutation = useDeleteContract({
    mutation: {
      onSuccess: async (_data, vars) => {
        toast.success("Xóa hợp đồng thành công");
        invalidate.removeDetail("contracts", vars.id);
        await invalidate.resource(["contracts", "contractFiles"]);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa hợp đồng");
      },
    },
  });

  const updateContractMutation = useUpdateContract({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật hợp đồng thành công");
        await invalidate.resource(["contracts", "contractFiles"]);
        setCancelDialog(null);
        setCancelReason("");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật hợp đồng");
      },
    },
  });

  const handleOpenCancelDialog = (
    contractId: string,
    contractNumber: string,
    action: "request" | "approve" | "reject",
  ) => {
    setCancelDialog({ open: true, contractId, contractNumber, action });
    setCancelReason("");
  };

  const handleConfirmCancelAction = async () => {
    if (!cancelDialog) return;
    const { contractId, action } = cancelDialog;
    const payload =
      action === "request"
        ? { status: "pending" as const, description: cancelReason || undefined }
        : action === "approve"
          ? { status: "cancelled" as const, description: cancelReason || undefined }
          : { status: "active" as const, description: cancelReason || undefined };

    try {
      await updateContractMutation.mutateAsync({ id: contractId, data: payload });
    } catch {
      // handled in onError
    }
  };
  const { data: contractTypesData } = useGetContractTypes(undefined, {
    query: {
      staleTime: 5 * 60 * 1000,
      retry: false,
    },
  });
  const contractTypes = contractTypesData?.data?.rows?.length
    ? contractTypesData.data.rows
    : DEFAULT_CONTRACT_TYPES;
  const contractTypeOptions = [
    { value: "", label: "Tất cả loại hợp đồng" },
    ...contractTypesToSelectOptions(contractTypes),
  ];

  const handleDelete = async (contractId: string, contractNumber: string) => {
    setDeletingContract({ id: contractId, number: contractNumber });
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingContract) return;
    try {
      await deleteContractMutation.mutateAsync({ id: deletingContract.id });
    } catch {
      // toast/error handling already wired in onError
    } finally {
      setConfirmOpen(false);
      setDeletingContract(null);
    }
  };

  const handleViewDetail = (contractId: string) => {
    setSelectedContractId(contractId);
    setIsEditMode(false);
  };

  const handleEdit = (contractId: string) => {
    setSelectedContractId(contractId);
    setIsEditMode(true);
  };

  const handleCloseDialog = () => {
    setSelectedContractId(null);
    setIsEditMode(false);
  };

  const handleEditSuccess = () => {
    setIsEditMode(false);
    // Keep the detail dialog open to show updated data
  };

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Build filters
  const filters: string[] = [`resident_id==${tenantId}`];
  if (debouncedSearch) {
    filters.push(`contract_number@=${debouncedSearch}`);
  }
  if (contractTypeId) {
    filters.push(`contract_type_id==${contractTypeId}`);
  }
  if (status) {
    filters.push(`status==${status}`);
  }

  const { data: contractsData, isLoading: contractsLoading } = useGetContracts({
    page,
    pageSize: pageSize,
    filters: filters.join(","),
  });

  // API can return either rows or items depending on version
  const responseData = contractsData?.data as unknown as {
    rows?: Array<{
      id: string;
      contract_number: string;
      contract_name?: string | null;
      contract_type?: string | null;
      contract_type_id?: string | null;
      description?: string | null;
      rent_amount?: number | null;
      deposit_amount?: number | null;
      payment_day?: number | null;
      signed_date?: string | null;
      expiry_date?: string | null;
    }>;
    items?: Array<{
      id: string;
      contract_number: string;
      contract_name?: string | null;
      contract_type: string;
      description?: string | null;
      rent_amount?: number | null;
      deposit_amount?: number | null;
      payment_day?: number | null;
      signed_date?: string | null;
      expiry_date?: string | null;
    }>;
    count?: number;
    total?: number;
    pageSize?: number;
    limit?: number;
  };

  const contracts = responseData?.rows || responseData?.items || [];
  const totalItems = responseData?.count || responseData?.total || 0;
  const currentPageSize = responseData?.pageSize || responseData?.limit || pageSize;

  const totalPages =
    totalItems && currentPageSize ? Math.ceil(totalItems / currentPageSize) : 0;

  const contractTypeLabel = (contract: {
    contract_type_id?: string | null;
    contract_type?: string | null;
  }) => {
    if (contract.contract_type_id) {
      return getContractTypeLabelById(contract.contract_type_id, contractTypes);
    }
    if (contract.contract_type) {
      return getContractTypeLabelByCode(contract.contract_type);
    }
    return "-";
  };

  // Check if any filters are active
  const hasActiveFilters = debouncedSearch || contractTypeId || status;

  return (
    <div className="space-y-4">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Danh sách hợp đồng ({totalItems})
        </h3>
        <Button
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setIsCreateOpen(true)}
        >
          Tạo hợp đồng mới
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <div className="relative">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Tìm theo số hợp đồng..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Select
                id="contractTypeFilter"
                value={contractTypeId}
                onChange={(e) => {
                  setContractTypeId(e.target.value);
                  setPage(1);
                }}
                options={contractTypeOptions}
              />
            </div>
            <div>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="flex h-9 w-full appearance-none rounded-md border border-gray-300 bg-white px-3 py-1 pr-8 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
              >
                {CONTRACT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {contractsLoading && (
        <Card>
          <CardContent className="relative py-12">
            <Spinner />
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!contractsLoading && (!contracts || contracts.length === 0) && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-gray-300" />
            {hasActiveFilters ? (
              <>
                <p className="mt-2 text-sm text-gray-500">
                  Không tìm thấy hợp đồng nào phù hợp
                </p>
                <p className="mt-1 text-xs text-gray-400">Thử thay đổi bộ lọc hoặc tìm kiếm</p>
              </>
            ) : (
              <>
                <p className="mt-2 text-sm text-gray-500">Chưa có hợp đồng nào</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => setIsCreateOpen(true)}
                >
                  Tạo hợp đồng mới
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Contracts List */}
      {!contractsLoading && contracts && contracts.length > 0 && (
        <div className="space-y-4">
          {contracts.map(
            (contract: {
              id: string;
              contract_number: string;
              contract_name?: string | null;
              contract_type?: string | null;
              description?: string | null;
              rent_amount?: number | null;
              deposit_amount?: number | null;
              payment_day?: number | null;
              signed_date?: string | null;
              expiry_date?: string | null;
            }) => {
              const statusConfig =
                CONTRACT_STATUS_CONFIG[
                  (contract as unknown as { status?: string })
                    .status as keyof typeof CONTRACT_STATUS_CONFIG
                ];

              return (
                <Card key={contract.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CardTitle>
                          {contract.contract_name || contract.contract_number}
                        </CardTitle>
                        {statusConfig && (
                          <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <InfoRow
                        icon={Shield}
                        label="Số hợp đồng"
                        value={contract.contract_number}
                      />
                      <InfoRow
                        icon={FileText}
                        label="Loại hợp đồng"
                        value={contractTypeLabel(contract)}
                      />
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
                        <p className="text-sm text-gray-700">{contract.description}</p>
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Eye className="h-4 w-4" />}
                        onClick={() => handleViewDetail(contract.id)}
                      >
                        Xem chi tiết
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Edit className="h-4 w-4" />}
                        onClick={() => handleEdit(contract.id)}
                      >
                        Sửa
                      </Button>
                      {(contract as unknown as { status?: string }).status === "active" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-orange-200 text-orange-700 hover:border-orange-300 hover:bg-orange-50"
                          onClick={() =>
                            handleOpenCancelDialog(
                              contract.id,
                              contract.contract_number,
                              "request",
                            )
                          }
                        >
                          Đề xuất hủy
                        </Button>
                      )}
                      {(contract as unknown as { status?: string }).status === "pending" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-green-200 text-green-700 hover:border-green-300 hover:bg-green-50"
                            onClick={() =>
                              handleOpenCancelDialog(
                                contract.id,
                                contract.contract_number,
                                "approve",
                              )
                            }
                          >
                            Duyệt hủy
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50"
                            onClick={() =>
                              handleOpenCancelDialog(
                                contract.id,
                                contract.contract_number,
                                "reject",
                              )
                            }
                          >
                            Từ chối
                          </Button>
                        </>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Trash2 className="h-4 w-4" />}
                        onClick={() => handleDelete(contract.id, contract.contract_number)}
                        disabled={deleteContractMutation.isPending}
                      >
                        Xóa
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            },
          )}
        </div>
      )}

      {/* Pagination */}
      {!contractsLoading && contracts && contracts.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Trang {page} / {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Trước
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Sau
            </Button>
          </div>
        </div>
      )}

      {/* Dialogs */}
      {selectedContractId && !isEditMode && (
        <ContractDetailDialog
          contractId={selectedContractId}
          onClose={handleCloseDialog}
          onEdit={() => setIsEditMode(true)}
        />
      )}

      {selectedContractId && isEditMode && (
        <ContractEditDialog
          contractId={selectedContractId}
          onClose={handleCloseDialog}
          onSuccess={handleEditSuccess}
        />
      )}

      <ContractCreateDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        residentId={tenantId}
        onSuccess={() => {
          setPage(1);
        }}
      />

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title="Xóa hợp đồng"
        description={`Bạn có chắc chắn muốn xóa hợp đồng "${deletingContract?.number}"? Hành động này không thể hoàn tác.`}
        isLoading={deleteContractMutation.isPending}
        onConfirm={handleConfirmDelete}
      />

      {/* Contract Cancellation Workflow Dialog */}
      <Dialog open={!!cancelDialog} onOpenChange={(open) => !open && setCancelDialog(null)}>
        {cancelDialog && (
          <DialogContent
            title={
              cancelDialog.action === "request"
                ? "Đề xuất hủy hợp đồng"
                : cancelDialog.action === "approve"
                  ? "Duyệt hủy hợp đồng"
                  : "Từ chối hủy hợp đồng"
            }
            description={`Số hợp đồng: ${cancelDialog.contractNumber}`}
          >
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Lý do / Ghi chú
                </label>
                <textarea
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  rows={3}
                  placeholder="Nhập lý do..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" size="sm" onClick={() => setCancelDialog(null)}>
                Hủy
              </Button>
              <Button
                size="sm"
                variant={cancelDialog.action === "reject" ? "outline" : "primary"}
                className={
                  cancelDialog.action === "approve"
                    ? "border-green-200 bg-green-600 text-white hover:bg-green-700"
                    : cancelDialog.action === "request"
                      ? "border-orange-200 bg-orange-600 text-white hover:bg-orange-700"
                      : "border-red-200 text-red-700 hover:bg-red-50"
                }
                loading={updateContractMutation.isPending}
                onClick={handleConfirmCancelAction}
              >
                {cancelDialog.action === "request"
                  ? "Gửi đề xuất"
                  : cancelDialog.action === "approve"
                    ? "Duyệt hủy"
                    : "Từ chối hủy"}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
