"use client";

import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateIncidentType } from "@/api/endpoints/incident-types";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

interface IncidentTypeCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function IncidentTypeCreateDialog({
  open,
  onOpenChange,
  onSuccess,
}: IncidentTypeCreateDialogProps) {
  const invalidate = useInvalidate();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const createMutation = useCreateIncidentType({
    mutation: {
      onSuccess: async () => {
        toast.success("Tạo loại sự cố thành công");
        await invalidate.resource("incidentTypes");
        onSuccess?.();
        onOpenChange(false);
        setFormData({ name: "", description: "" });
      },
      onError: (error: unknown) => {
        toast.apiError(error, "Có lỗi xảy ra khi tạo loại sự cố");
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Vui lòng nhập tên loại sự cố");
      return;
    }

    createMutation.mutate({
      data: {
        name: formData.name,
        description: formData.description || "",
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="Thêm loại sự cố mới" description="Tạo loại sự cố mới cho hệ thống">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Tên loại sự cố *"
            placeholder="VD: Điện nước, Vệ sinh, Bảo trì..."
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <Textarea
            label="Mô tả"
            placeholder="Mô tả chi tiết về loại sự cố này..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" loading={createMutation.isPending}>
              Tạo loại sự cố
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
