"use client";

import { useState } from "react";
import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, X, DoorOpen } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui";
import { AlertBanner } from "@/components/ui/alert-banner";
import {
  useGetRoomCheckoutRequest,
  useApproveRoomCheckoutRequest,
  useRejectRoomCheckoutRequest,
} from "@/api/endpoints/room-checkout-requests";
import { toast } from "@/lib/utils/toast";
import { formatCurrency } from "@/lib/utils";

const statusConfig: Record<
  string,
  { label: string; variant: "warning" | "success" | "danger" | "default" }
> = {
  pending: { label: "Đang xử lý", variant: "warning" },
  approved: { label: "Đã chấp nhận", variant: "success" },
  rejected: { label: "Đã từ chối", variant: "danger" },
};

export default function RoomCheckoutRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: responseData, isLoading, isError } = useGetRoomCheckoutRequest(id);
  const request = responseData?.data;

  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reviewReason, setReviewReason] = useState("");
  const [moveOutAt, setMoveOutAt] = useState("");

  const approveMutation = useApproveRoomCheckoutRequest({
    mutation: {
      onSuccess: async () => {
        toast.success("Chấp nhận trả phòng thành công");
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/room-checkout-requests`],
        });
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/room-checkout-requests/${id}`],
        });
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/dashboard/summary`],
        });
        setApproveOpen(false);
        router.push("/room-checkout-requests");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi chấp nhận trả phòng");
      },
    },
  });

  const rejectMutation = useRejectRoomCheckoutRequest({
    mutation: {
      onSuccess: async () => {
        toast.success("Từ chối trả phòng thành công");
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/room-checkout-requests`],
        });
        await queryClient.invalidateQueries({
          queryKey: [`/api/v1/room-checkout-requests/${id}`],
        });
        setRejectOpen(false);
        router.push("/room-checkout-requests");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi từ chối trả phòng");
      },
    },
  });

  const handleApprove = () => {
    approveMutation.mutate({
      id,
      data: {
        review_reason: reviewReason || null,
        ...(moveOutAt ? { move_out_at: new Date(moveOutAt).toISOString() } : {}),
      },
    });
  };

  const handleReject = () => {
    if (!reviewReason.trim()) {
      toast.error("Lý do từ chối là bắt buộc");
      return;
    }
    rejectMutation.mutate({
      id,
      data: {
        review_reason: reviewReason,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (isError || !request) {
    return (
      <AlertBanner
        variant="error"
        title="Không tìm thấy yêu cầu"
        description="Yêu cầu trả phòng không tồn tại hoặc bạn không có quyền truy cập."
      />
    );
  }

  const config = statusConfig[request.status] ?? {
    label: request.status,
    variant: "default" as const,
  };
  const isPending = request.status === "pending";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Chi tiết yêu cầu trả phòng"
        description={`ID: ${id}`}
        actions={
          <Link href="/room-checkout-requests">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Quay lại
            </Button>
          </Link>
        }
      />

      {/* Status banner */}
      <div className="flex items-center gap-3">
        <Badge variant={config.variant}>{config.label}</Badge>
        <span className="text-sm" style={{ color: "var(--text-muted)" }}>
          Tạo lúc: {new Date(request.created_at).toLocaleString("vi-VN")}
        </span>
      </div>

      {/* Resident info */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin cư dân</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoField label="Họ tên" value={request.resident.full_name} />
            <InfoField label="Email" value={request.resident.email} />
            <InfoField label="SĐT" value={request.resident.phone} />
            <InfoField label="CCCD" value={request.resident.id_card} />
            <InfoField
              label="Trạng thái cư dân"
              value={
                request.resident.status === "active" ? "Đang hoạt động" : "Không hoạt động"
              }
            />
            <InfoField label="Quốc tịch" value={request.resident.nationality} />
          </div>
        </CardContent>
      </Card>

      {/* Request info */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin yêu cầu</CardTitle>
        </CardHeader>
        <CardContent className="mt-4 space-y-4">
          <div>
            <p className="mb-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              Lý do
            </p>
            <p style={{ color: "var(--text-primary)" }}>{request.request_reason}</p>
          </div>
          {request.request_note && (
            <div>
              <p className="mb-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                Ghi chú
              </p>
              <p style={{ color: "var(--text-primary)" }}>{request.request_note}</p>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <InfoField
              label="Ngày dự kiến trả"
              value={
                request.requested_move_out_at
                  ? new Date(request.requested_move_out_at).toLocaleString("vi-VN")
                  : "—"
              }
            />
            <InfoField
              label="Ngày trả thực tế"
              value={
                request.actual_move_out_at
                  ? new Date(request.actual_move_out_at).toLocaleString("vi-VN")
                  : "—"
              }
            />
          </div>
          {request.review_reason && (
            <div>
              <p className="mb-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                Ghi chú admin
              </p>
              <p style={{ color: "var(--text-primary)" }}>{request.review_reason}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stays */}
      <Card>
        <CardHeader>
          <CardTitle>Vị trí ({request.stays.length} nơi ở)</CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="flex flex-col gap-4">
            {request.stays.map((stay) => {
              const loc = stay.location_snapshot;
              return (
                <div
                  key={stay.resident_stay_id}
                  className="rounded-lg border p-4"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <InfoField label="Tòa nhà" value={loc.building.name} />
                    <InfoField label="Căn hộ" value={loc.apartment.name} />
                    <InfoField label="Phòng" value={loc.room.name} />
                    <InfoField label="Giường" value={loc.bed.name} />
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <InfoField
                      label="Ngày vào"
                      value={new Date(stay.move_in_at).toLocaleDateString("vi-VN")}
                    />
                    <InfoField
                      label="Ngày ra"
                      value={
                        stay.move_out_at
                          ? new Date(stay.move_out_at).toLocaleDateString("vi-VN")
                          : "—"
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Residence record */}
      {request.residence_record && (
        <Card>
          <CardHeader>
            <CardTitle>Hồ sơ cư trú</CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoField
                label="Mã hồ sơ"
                value={request.residence_record.record_code ?? "—"}
              />
              <InfoField label="Trạng thái" value={request.residence_record.status} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Contracts */}
      {request.contracts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Hợp đồng ({request.contracts.length})</CardTitle>
          </CardHeader>
          <CardContent className="mt-4">
            <div className="flex flex-col gap-4">
              {request.contracts.map((contract) => (
                <div
                  key={contract.id}
                  className="rounded-lg border p-4"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoField label="Số hợp đồng" value={contract.contract_number} />
                    <InfoField label="Tên hợp đồng" value={contract.contract_name ?? "—"} />
                    <InfoField label="Loại" value={contract.contract_type?.name_vi ?? "—"} />
                    <InfoField
                      label="Tiền thuê"
                      value={contract.rent_amount ? formatCurrency(contract.rent_amount) : "—"}
                    />
                    <InfoField
                      label="Tiền cọc"
                      value={
                        contract.deposit_amount ? formatCurrency(contract.deposit_amount) : "—"
                      }
                    />
                    <InfoField label="Trạng thái" value={contract.status ?? "—"} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Approve / Reject actions */}
      {isPending && (
        <Card>
          <CardHeader>
            <CardTitle>Hành động duyệt</CardTitle>
          </CardHeader>
          <CardContent className="mt-4 space-y-4">
            {!approveOpen && !rejectOpen && (
              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    setApproveOpen(true);
                    setRejectOpen(false);
                    setReviewReason("");
                    setMoveOutAt("");
                  }}
                  variant="primary"
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  Chấp nhận
                </Button>
                <Button
                  onClick={() => {
                    setRejectOpen(true);
                    setApproveOpen(false);
                    setReviewReason("");
                  }}
                  variant="outline"
                  leftIcon={<X className="h-4 w-4" />}
                >
                  Từ chối
                </Button>
              </div>
            )}

            {approveOpen && (
              <div className="space-y-4">
                <div>
                  <label
                    className="mb-2 block text-sm font-medium"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Ghi chú admin (tùy chọn)
                  </label>
                  <Textarea
                    value={reviewReason}
                    onChange={(e) => setReviewReason(e.target.value)}
                    placeholder="VD: Đã hoàn tất bàn giao phòng và chìa khóa"
                    rows={3}
                  />
                </div>
                <div>
                  <label
                    className="mb-2 block text-sm font-medium"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Thời điểm trả thực tế (tùy chọn)
                  </label>
                  <Input
                    type="datetime-local"
                    value={moveOutAt}
                    onChange={(e) => setMoveOutAt(e.target.value)}
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleApprove}
                    loading={approveMutation.isPending}
                    leftIcon={<Check className="h-4 w-4" />}
                  >
                    Xác nhận chấp nhận
                  </Button>
                  <Button variant="outline" onClick={() => setApproveOpen(false)}>
                    Hủy
                  </Button>
                </div>
              </div>
            )}

            {rejectOpen && (
              <div className="space-y-4">
                <div>
                  <label
                    className="mb-2 block text-sm font-medium"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Lý do từ chối <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    value={reviewReason}
                    onChange={(e) => setReviewReason(e.target.value)}
                    placeholder="VD: Cư dân chưa hoàn tất nghĩa vụ thanh toán"
                    rows={3}
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={handleReject}
                    loading={rejectMutation.isPending}
                    leftIcon={<X className="h-4 w-4" />}
                  >
                    Xác nhận từ chối
                  </Button>
                  <Button variant="outline" onClick={() => setRejectOpen(false)}>
                    Hủy
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="mb-0.5 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </p>
      <p className="text-sm" style={{ color: "var(--text-primary)" }}>
        {value || "—"}
      </p>
    </div>
  );
}
