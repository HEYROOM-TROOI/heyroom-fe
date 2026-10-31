"use client";

import { use } from "react";
import { useRouter } from "@/i18n/navigation";
import { useCallback } from "react";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("billing");
  const tToast = useTranslations("billing.reminders");
  const router = useRouter();
  const invalidate = useInvalidate();

  const { data, isLoading, isError } = useGetDebtReminderPolicyById(id);

  const updateMutation = useUpdateDebtReminderPolicy({
    mutation: {
      onSuccess: async () => {
        toast.success(tToast("updatedToast"));
        await invalidate.resource("debtReminderPolicies", id);
        router.push(`/payment-reminders/${id}`);
      },
      onError: (error: unknown) => {
        toast.apiError(error, tToast("updateErrorToast"));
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
        <p className="text-sm text-gray-500">{t("reminders.notFound")}</p>
        <Button
          variant="outline"
          onClick={() => router.back()}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          {t("common.back")}
        </Button>
      </div>
    );
  }

  const policy = data.data;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("reminders.editTitle")}
        description={t("reminders.editDesc", { name: policy.name })}
        actions={
          <Button
            variant="ghost"
            onClick={() => router.back()}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            {t("common.back")}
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
            targets: policy.targets?.map((target) => ({
              targetType: target.target_type,
              targetId: target.target_id,
            })),
          } as Partial<DebtReminderPolicyUpdateBody>
        }
        onSubmit={handleSubmit}
        isLoading={updateMutation.isPending}
      />
    </div>
  );
}
