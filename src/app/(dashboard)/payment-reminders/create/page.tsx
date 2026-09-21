"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { PolicyForm } from "../_components/PolicyForm";
import { useCreateDebtReminderPolicy } from "@/api/endpoints/debt-reminder-policies";
import { useInvalidate } from "@/lib/query";
import { toast } from "@/lib/utils/toast";

export default function CreatePolicyPage() {
  const router = useRouter();
  const invalidate = useInvalidate();

  const createMutation = useCreateDebtReminderPolicy({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo chính sách thành công");
        await invalidate.resource("debtReminderPolicies");
        router.push("/payment-reminders");
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi tạo chính sách");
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
        title="Tạo chính sách nhắc nợ"
        description="Thiết lập thời điểm, kênh gửi và đối tượng áp dụng cho chính sách nhắc nợ"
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
      <PolicyForm mode="create" onSubmit={handleSubmit} isLoading={createMutation.isPending} />
    </div>
  );
}
