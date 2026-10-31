"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PolicyForm } from "../_components/PolicyForm";
import { useCreateDebtReminderPolicy } from "@/api/endpoints/debt-reminder-policies";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";

export default function CreatePolicyPage() {
  const t = useTranslations("billing");
  const tToast = useTranslations("billing.reminders");
  const router = useRouter();
  const invalidate = useInvalidate();

  const createMutation = useCreateDebtReminderPolicy({
    mutation: {
      onSuccess: async () => {
        toast.success(tToast("createdToast"));
        await invalidate.resource("debtReminderPolicies");
        router.push("/payment-reminders");
      },
      onError: (error: unknown) => {
        toast.apiError(error, tToast("createErrorToast"));
      },
    },
  });

  const handleSubmit = async (
    data: Parameters<typeof createMutation.mutateAsync>[0]["data"],
  ) => {
    await createMutation.mutateAsync({ data });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("reminders.createTitle")}
        description={t("reminders.createDesc")}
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
      <PolicyForm mode="create" onSubmit={handleSubmit} isLoading={createMutation.isPending} />
    </div>
  );
}
