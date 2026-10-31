"use client";

import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui";
import { useGetIncidentTypeById, useUpdateIncidentType } from "@/api/endpoints/incident-types";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

interface IncidentTypeEditDialogProps {
  incidentTypeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function IncidentTypeEditDialog(props: IncidentTypeEditDialogProps) {
  const t = useTranslations("operations");
  const { data, isLoading } = useGetIncidentTypeById(props.incidentTypeId, {
    query: { enabled: props.open && !!props.incidentTypeId },
  });

  if (isLoading || !data?.data) {
    return (
      <Dialog open={props.open} onOpenChange={props.onOpenChange}>
        <DialogContent
          title={t("incidentTypes.edit.title")}
          description={t("incidentTypes.edit.loadingDescription")}
        >
          <div className="relative py-12">
            <Spinner />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        title={t("incidentTypes.edit.title")}
        description={t("incidentTypes.edit.description")}
      >
        <IncidentTypeEditForm
          key={`${props.incidentTypeId}-${data.data.name}`}
          incidentTypeId={props.incidentTypeId}
          defaultName={data.data.name}
          defaultDescription={data.data.description || ""}
          onOpenChange={props.onOpenChange}
          onSuccess={props.onSuccess}
        />
      </DialogContent>
    </Dialog>
  );
}

interface FormValues {
  name: string;
  description: string;
}

interface IncidentTypeEditFormProps {
  incidentTypeId: string;
  defaultName: string;
  defaultDescription: string;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

function IncidentTypeEditForm({
  incidentTypeId,
  defaultName,
  defaultDescription,
  onOpenChange,
  onSuccess,
}: IncidentTypeEditFormProps) {
  const t = useTranslations("operations");
  const invalidate = useInvalidate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      name: defaultName,
      description: defaultDescription,
    },
  });

  const updateMutation = useUpdateIncidentType({
    mutation: {
      onSuccess: async () => {
        toast.success(t("incidentTypes.edit.success"));
        await invalidate.resource("incidentTypes", incidentTypeId);
        onSuccess?.();
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("incidentTypes.edit.error"));
      },
    },
  });

  const onSubmit = (values: FormValues) => {
    if (!values.name.trim()) {
      toast.error(t("incidentTypes.create.nameRequired"));
      return;
    }
    updateMutation.mutate({
      id: incidentTypeId,
      data: {
        name: values.name,
        description: values.description || undefined,
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={t("incidentTypes.edit.nameLabel")}
        placeholder={t("incidentTypes.edit.namePlaceholder")}
        {...register("name", { required: t("incidentTypes.edit.nameRequired") })}
        error={errors.name?.message}
      />

      <Textarea
        label={t("incidentTypes.edit.descriptionLabel")}
        placeholder={t("incidentTypes.edit.descriptionPlaceholder")}
        {...register("description")}
        rows={4}
      />

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          {t("incidentTypes.edit.cancel")}
        </Button>
        <Button type="submit" loading={updateMutation.isPending}>
          {t("incidentTypes.edit.submit")}
        </Button>
      </div>
    </form>
  );
}
