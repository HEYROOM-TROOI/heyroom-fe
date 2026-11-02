"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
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
  createNotificationTemplateSchema,
  type NotificationTemplateFormValues,
} from "@/lib/validations/notification-template";

interface TemplateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: NotificationTemplate;
  onSuccess?: () => void;
}

/** Task 43: template types follow the BE notification_type allow-list. */
const TYPE_VALUES = [
  "announcement",
  "reminder",
  "billing",
  "payment",
  "contract",
  "incident",
  "system_alert",
  "security_alert",
] as const;

/** Active campaign channels only (Task 43 §3.2); SMS/Zalo/Email stay disabled. */
const CHANNEL_VALUES = ["in_app", "push"] as const;

const STATUS_VALUES = ["ACTIVE", "INACTIVE", "DRAFT"] as const;

const DEFAULT_VALUES: NotificationTemplateFormValues = {
  code: "",
  name: "",
  type: "announcement",
  channel: "in_app",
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
  const t = useTranslations("notifications");
  const locale = useLocale() as "vi" | "en";
  const invalidate = useInvalidate();
  const isEdit = !!initialData?.id;

  const createMutation = useCreateNotificationTemplate();
  const updateMutation = useUpdateNotificationTemplate();

  const TYPE_OPTIONS = TYPE_VALUES.map((value) => ({
    value,
    label: t(`templates.form.type.${value}`),
  }));

  const CHANNEL_OPTIONS = CHANNEL_VALUES.map((value) => ({
    value,
    label: t(`templates.form.channel.${value}`),
  }));

  const STATUS_OPTIONS = STATUS_VALUES.map((value) => ({
    value,
    label: t(`templates.form.status.${value}`),
  }));

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NotificationTemplateFormValues>({
    resolver: zodResolver(createNotificationTemplateSchema(locale)),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          code: initialData.code || "",
          name: initialData.name,
          type: initialData.type as NotificationTemplateFormValues["type"],
          channel: initialData.channel as NotificationTemplateFormValues["channel"],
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
      code: values.code,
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
        : [],
      status: values.status,
    };

    try {
      if (isEdit && initialData) {
        await updateMutation.mutateAsync({ templateId: initialData.id, data: body });
        toast.success(t("templates.form.updateSuccessToast"));
        invalidate.resource("notificationTemplates", initialData.id);
      } else {
        await createMutation.mutateAsync({ data: body });
        toast.success(t("templates.form.createSuccessToast"));
        await invalidate.resource("notificationTemplates");
      }

      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      toast.apiError(
        error,
        isEdit ? t("templates.form.updateApiError") : t("templates.form.createApiError"),
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={isEdit ? t("templates.form.editTitle") : t("templates.form.createTitle")}
        description={isEdit ? undefined : t("templates.form.createDescription")}
        className="max-w-2xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t("templates.form.codeLabel")}
              placeholder={t("templates.form.codePlaceholder")}
              {...register("code")}
              error={errors.code?.message}
            />
            <Input
              label={t("templates.form.nameLabel")}
              placeholder={t("templates.form.namePlaceholder")}
              {...register("name")}
              error={errors.name?.message}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label={t("templates.form.typeLabel")}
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
              label={t("templates.form.channelLabel")}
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
            label={t("templates.form.subjectLabel")}
            placeholder={t("templates.form.subjectPlaceholder")}
            {...register("subject")}
            error={errors.subject?.message}
          />

          <Textarea
            label={t("templates.form.contentLabel")}
            placeholder={t("templates.form.contentPlaceholder")}
            rows={4}
            {...register("content")}
            error={errors.content?.message}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Textarea
              label={t("templates.form.descriptionLabel")}
              placeholder={t("templates.form.descriptionPlaceholder")}
              rows={2}
              {...register("description")}
              error={errors.description?.message}
            />
            <div className="space-y-4">
              <Input
                label={t("templates.form.variablesLabel")}
                placeholder={t("templates.form.variablesPlaceholder")}
                {...register("variables")}
                error={errors.variables?.message}
              />
              <Select
                label={t("templates.form.statusLabel")}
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
              {t("templates.form.cancel")}
            </Button>
            <Button
              type="submit"
              loading={isSubmitting}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {isEdit ? t("templates.form.save") : t("templates.form.create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
