"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import {
  useCreateNotificationTemplate,
  useUpdateNotificationTemplate,
} from "@/api/endpoints/notification-templates";
import type { NotificationTemplate } from "@/api/models";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";
import {
  notificationTemplateSchema,
  type NotificationTemplateFormValues,
} from "@/lib/validations/notification-template";

interface TemplateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: NotificationTemplate;
  onSuccess?: () => void;
}

const TYPE_OPTIONS = [
  { value: "MARKETING", label: "Marketing" },
  { value: "BILLING", label: "Hóa đơn" },
  { value: "SYSTEM_ALERT", label: "Cảnh báo hệ thống" },
  { value: "TRANSACTIONAL", label: "Giao dịch" },
  { value: "REMINDER", label: "Nhắc nhở" },
  { value: "ANNOUNCEMENT", label: "Thông báo chung" },
];

const CHANNEL_OPTIONS = [
  { value: "SMS", label: "SMS" },
  { value: "EMAIL", label: "Email" },
  { value: "ZALO_ZNS", label: "Zalo ZNS" },
  { value: "ZALO_OA", label: "Zalo OA" },
  { value: "APP_PUSH", label: "App Push" },
  { value: "IN_APP", label: "In App" },
  { value: "WEB_PUSH", label: "Web Push" },
];

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Đang hoạt động" },
  { value: "INACTIVE", label: "Tạm dừng" },
  { value: "DRAFT", label: "Bản nháp" },
];

const DEFAULT_VALUES: NotificationTemplateFormValues = {
  code: "",
  name: "",
  type: "ANNOUNCEMENT",
  channel: "APP_PUSH",
  content: "",
  subject: "",
  description: "",
  variables: "",
  status: "ACTIVE",
};

export function TemplateFormDialog({
  open,
  onOpenChange,
  initialData,
  onSuccess,
}: TemplateFormDialogProps) {
  const invalidate = useInvalidate();
  const isEdit = !!initialData?.id;

  const createMutation = useCreateNotificationTemplate();
  const updateMutation = useUpdateNotificationTemplate();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NotificationTemplateFormValues>({
    resolver: zodResolver(notificationTemplateSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          code: initialData.code || "",
          name: initialData.name,
          type: initialData.type,
          channel: initialData.channel,
          content: initialData.content,
          subject: initialData.subject || "",
          description: initialData.description || "",
          variables: initialData.variables?.join(", ") || "",
          status: initialData.status,
        });
      } else {
        reset(DEFAULT_VALUES);
      }
    }
  }, [open, initialData, reset]);

  const onSubmit = async (values: NotificationTemplateFormValues) => {
    const body = {
      code: values.code || undefined,
      name: values.name,
      type: values.type,
      channel: values.channel,
      content: values.content,
      subject: values.subject || undefined,
      description: values.description || undefined,
      variables: values.variables
        ? values.variables
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
      status: values.status,
    };

    try {
      if (isEdit && initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, data: body });
        toast.success("Cập nhật mẫu thông báo thành công");
        invalidate.resource("notificationTemplates", initialData.id);
      } else {
        await createMutation.mutateAsync({ data: body });
        toast.success("Tạo mẫu thông báo thành công");
        await invalidate.resource("notificationTemplates");
      }

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      toast.apiError(error, isEdit ? "Có lỗi khi cập nhật mẫu" : "Có lỗi khi tạo mẫu");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={isEdit ? "Chỉnh sửa mẫu thông báo" : "Tạo mẫu thông báo"}
        description={isEdit ? undefined : "Dùng biến dạng {ten_bien} trong nội dung"}
        className="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Mã định danh"
              placeholder="Để trống để tự sinh"
              {...register("code")}
              error={errors.code?.message}
            />
            <Input
              label="Tên mẫu *"
              placeholder="VD: Nhắc hóa đơn hằng tháng"
              {...register("name")}
              error={errors.name?.message}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Loại mẫu *"
              options={TYPE_OPTIONS}
              value={watch("type")}
              onValueChange={(v) =>
                setValue("type", v as NotificationTemplateFormValues["type"], {
                  shouldValidate: true,
                })
              }
              error={errors.type?.message}
            />
            <Select
              label="Kênh gửi *"
              options={CHANNEL_OPTIONS}
              value={watch("channel")}
              onValueChange={(v) =>
                setValue("channel", v as NotificationTemplateFormValues["channel"], {
                  shouldValidate: true,
                })
              }
              error={errors.channel?.message}
            />
          </div>

          <Input
            label="Tiêu đề"
            placeholder="VD: Hóa đơn tháng {month} đã sẵn sàng"
            {...register("subject")}
            error={errors.subject?.message}
          />

          <Textarea
            label="Nội dung *"
            placeholder="Nội dung thông báo, có thể dùng {biến}..."
            rows={4}
            {...register("content")}
            error={errors.content?.message}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Textarea
              label="Mô tả"
              placeholder="Mô tả ngắn về mẫu"
              rows={2}
              {...register("description")}
              error={errors.description?.message}
            />
            <div className="space-y-4">
              <Input
                label="Biến (phân cách bằng dấu phẩy)"
                placeholder="tenant_name, amount, month"
                {...register("variables")}
                error={errors.variables?.message}
              />
              <Select
                label="Trạng thái"
                options={STATUS_OPTIONS}
                value={watch("status") || "ACTIVE"}
                onValueChange={(v) =>
                  setValue("status", v as NotificationTemplateFormValues["status"], {
                    shouldValidate: true,
                  })
                }
                error={errors.status?.message}
              />
            </div>
          </div>

          <DialogFooter>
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
              {isEdit ? "Lưu thay đổi" : "Tạo mới"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
