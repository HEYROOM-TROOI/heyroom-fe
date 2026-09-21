"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2, Bell } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import type { ReminderType, PolicyStatus } from "../_mockup";
import {
  useGetDebtReminderPolicyById,
  useDeleteDebtReminderPolicy,
} from "@/api/endpoints/debt-reminder-policies";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useState, useCallback } from "react";
import { reminderTypeConfig, statusConfig, channelOptions } from "../_mockup";

export default function PolicyDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = use(props.params);
  const { id } = params;
  const router = useRouter();
  const invalidate = useInvalidate();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data, isLoading, isError } = useGetDebtReminderPolicyById(id);

  const deleteMutation = useDeleteDebtReminderPolicy({
    mutation: {
      onSuccess: async () => {
        toast.success("Xóa chính sách thành công");
        await invalidate.resource("debtReminderPolicies");
        router.push("/payment-reminders");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi xóa chính sách");
      },
    },
  });

  const handleDelete = useCallback(() => {
    setConfirmOpen(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    try {
      await deleteMutation.mutateAsync({ id });
    } catch (error: unknown) {
      toast.apiError(error, "Có lỗi xảy ra khi xóa chính sách");
    } finally {
      setConfirmOpen(false);
    }
  }, [id, deleteMutation]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <Bell className="h-12 w-12 text-gray-300" />
        <p className="text-sm text-gray-500">Không tìm thấy chính sách này.</p>
        <Link href="/payment-reminders">
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Quay lại danh sách
          </Button>
        </Link>
      </div>
    );
  }

  const policy = data.data;
  const reminderCfg = reminderTypeConfig[policy.reminder_type as ReminderType] ?? {
    label: policy.reminder_type,
    variant: "default" as const,
  };
  const statusCfg = statusConfig[policy.status as PolicyStatus] ?? {
    label: policy.status,
    variant: "default" as const,
  };

  const offsetLabel =
    policy.days_offset < 0
      ? `${Math.abs(policy.days_offset)} ngày trước hạn`
      : policy.days_offset === 0
        ? "Đúng ngày đến hạn"
        : `${policy.days_offset} ngày sau hạn`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={policy.name}
        description="Chi tiết chính sách nhắc nợ"
        actions={
          <div className="flex items-center gap-2">
            <Link href={`/payment-reminders/${id}/edit`}>
              <Button variant="outline" leftIcon={<Pencil className="h-4 w-4" />}>
                Chỉnh sửa
              </Button>
            </Link>
            <Button
              variant="outline"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={handleDelete}
              loading={deleteMutation.isPending}
              className="text-red-600 hover:text-red-700"
            >
              Xóa
            </Button>
            <Button
              variant="ghost"
              onClick={() => router.back()}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Quay lại
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Thông tin chính sách</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <DetailRow label="Trạng thái">
              <Badge variant={statusCfg.variant}>{statusCfg.label}</Badge>
            </DetailRow>
            <DetailRow label="Loại nhắc nhở">
              <Badge variant={reminderCfg.variant}>{reminderCfg.label}</Badge>
            </DetailRow>
            <DetailRow label="Thời điểm gửi">{offsetLabel}</DetailRow>
            <DetailRow label="Giờ gửi">{policy.send_time}</DetailRow>
            <DetailRow label="Kênh gửi">
              <div className="flex flex-wrap gap-1">
                {((policy.channels as string[] | undefined) ?? []).map((ch) => {
                  const found = channelOptions.find((c) => c.value === ch);
                  return (
                    <Badge key={ch} variant="default">
                      {found?.label ?? ch}
                    </Badge>
                  );
                })}
              </div>
            </DetailRow>
            <DetailRow label="Ngày tạo">
              {new Date(policy.created_at).toLocaleString("vi-VN")}
            </DetailRow>
            <DetailRow label="Cập nhật lần cuối">
              {new Date(policy.updated_at).toLocaleString("vi-VN")}
            </DetailRow>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Đối tượng áp dụng ({policy.targets?.length ?? 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {policy.targets && policy.targets.length > 0 ? (
              <div className="flex flex-col gap-2">
                {policy.targets.map((target) => (
                  <TargetItem key={target.id} target={target} />
                ))}
              </div>
            ) : (
              <p className="py-4 text-center text-sm text-gray-500">
                Chưa có đối tượng nào được áp dụng.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        variant="delete"
        title="Xóa chính sách nhắc nợ"
        description={`Bạn có chắc chắn muốn xóa chính sách "${policy.name}"? Hành động này không thể hoàn tác và sẽ xóa vĩnh viễn chính sách cùng tất cả đối tượng áp dụng.`}
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-sm text-gray-500">{label}</span>
      <span className="text-right text-sm font-medium">{children}</span>
    </div>
  );
}

function TargetItem({
  target,
}: {
  target: {
    target_type: string;
    target_id: string | null;
    target_details?: {
      name?: string;
      code?: string;
      floor?: number;
      full_name?: string;
      phone?: string;
    } | null;
  };
}) {
  const targetTypeLabels: Record<string, string> = {
    ALL: "Tất cả cư dân",
    BUILDING: "Tòa nhà",
    APARTMENT: "Căn hộ",
    ROOM: "Phòng",
    RESIDENT: "Cư dân",
  };

  const typeLabel = targetTypeLabels[target.target_type] ?? target.target_type;
  const details = target.target_details;

  let detailLabel = "Tất cả";
  if (details) {
    if (target.target_type === "RESIDENT") {
      detailLabel = [details.full_name, details.phone].filter(Boolean).join(" · ");
    } else {
      detailLabel =
        [details.name, details.code].filter(Boolean).join(" (") + (details.code ? ")" : "");
    }
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-gray-500">{typeLabel}</span>
        <span className="text-sm font-medium">{detailLabel}</span>
      </div>
      {details?.floor != null && <Badge variant="default">Tầng {details.floor}</Badge>}
    </div>
  );
}
