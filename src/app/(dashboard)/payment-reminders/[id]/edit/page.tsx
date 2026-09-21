"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { PolicyForm } from "../../_components/PolicyForm";
import type {
  DebtReminderPolicyUpdateBody,
  DebtReminderPolicyCreateBodyChannelsItem,
} from "@/api/models";
import {
  useGetDebtReminderPolicyById,
  useUpdateDebtReminderPolicy,
} from "@/api/endpoints/debt-reminder-policies";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";

export default function EditPolicyPage(props: { params: Promise<{ id: string }> }) {
  const params = use(props.params);
  const { id } = params;
  const router = useRouter();
  const invalidate = useInvalidate();

  const { data, isLoading, isError } = useGetDebtReminderPolicyById(id);

  const updateMutation = useUpdateDebtReminderPolicy({
    mutation: {
      onSuccess: async () => {
        toast.success("Cập nhật chính sách thành công");
        await invalidate.resource("debtReminderPolicies", id);
        router.push(`/payment-reminders/${id}`);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật chính sách");
      },
    },
  });

  const handleSubmit = useCallback(
    async (formData: DebtReminderPolicyUpdateBody) => {
      await updateMutation.mutateAsync({
        id,
        data: formData as DebtReminderPolicyUpdateBody,
      });
    },
    [id, updateMutation],
  );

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
        <p className="text-sm text-gray-500">Không tìm thấy chính sách này.</p>
        <Button
          variant="outline"
          onClick={() => router.back()}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Quay lại
        </Button>
      </div>
    );
  }

  const policy = data.data;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Chỉnh sửa chính sách nhắc nợ"
        description={`Đang chỉnh sửa: ${policy.name}`}
        actions={
          <Button
            variant="ghost"
            onClick={() => router.back()}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Quay lại
          </Button>
        }
      />
      <PolicyForm
        mode="edit"
        initialData={
          {
            name: policy.name,
            reminderType: policy.reminder_type,
            daysOffset: policy.days_offset,
            sendTime: policy.send_time,
            channels: policy.channels as DebtReminderPolicyCreateBodyChannelsItem[],
            status: policy.status,
            targets: policy.targets?.map((t) => ({
              targetType: t.target_type,
              targetId: t.target_id,
            })),
          } as Partial<DebtReminderPolicyUpdateBody>
        }
        onSubmit={handleSubmit}
        isLoading={updateMutation.isPending}
      />
    </div>
  );
}
