"use client";

import { useForm } from "react-hook-form";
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
  const { data, isLoading } = useGetIncidentTypeById(props.incidentTypeId, {
    query: { enabled: props.open && !!props.incidentTypeId },
  });

  if (isLoading || !data?.data) {
    return (
      <Dialog open={props.open} onOpenChange={props.onOpenChange}>
        <DialogContent title="Chỉnh sửa loại sự cố" description="Đang tải dữ liệu...">
          <div className="relative py-12">
            <Spinner />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent title="Chỉnh sửa loại sự cố" description="Cập nhật thông tin loại sự cố">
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
        toast.success("Cập nhật loại sự cố thành công");
        await invalidate.resource("incidentTypes", incidentTypeId);
        onSuccess?.();
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi cập nhật loại sự cố");
      },
    },
  });

  const onSubmit = (values: FormValues) => {
    if (!values.name.trim()) {
      toast.error("Vui lòng nhập tên loại sự cố");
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
        label="Tên loại sự cố *"
        placeholder="VD: Điện nước, Vệ sinh, Bảo trì..."
        {...register("name", { required: "Tên loại sự cố là bắt buộc" })}
        error={errors.name?.message}
      />

      <Textarea
        label="Mô tả"
        placeholder="Mô tả chi tiết về loại sự cố này..."
        {...register("description")}
        rows={4}
      />

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Hủy
        </Button>
        <Button type="submit" loading={updateMutation.isPending}>
          Cập nhật
        </Button>
      </div>
    </form>
  );
}
