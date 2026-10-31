"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("operations");
  const invalidate = useInvalidate();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const createMutation = useCreateIncidentType({
    mutation: {
      onSuccess: async () => {
        toast.success(t("incidentTypes.create.success"));
        await invalidate.resource("incidentTypes");
        onSuccess?.();
        onOpenChange(false);
        setFormData({ name: "", description: "" });
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("incidentTypes.create.error"));
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error(t("incidentTypes.create.nameRequired"));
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
      <DialogContent
        title={t("incidentTypes.create.title")}
        description={t("incidentTypes.create.description")}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t("incidentTypes.create.nameLabel")}
            placeholder={t("incidentTypes.create.namePlaceholder")}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <Textarea
            label={t("incidentTypes.create.descriptionLabel")}
            placeholder={t("incidentTypes.create.descriptionPlaceholder")}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("incidentTypes.create.cancel")}
            </Button>
            <Button type="submit" loading={createMutation.isPending}>
              {t("incidentTypes.create.submit")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
