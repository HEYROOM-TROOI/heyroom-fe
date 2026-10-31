"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { useCreateTechnician, useUpdateTechnician } from "@/api/endpoints/technicians";
import { toast } from "@/lib/utils/toast";
import { useInvalidate } from "@/lib/query";

interface TechnicianFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  technicianId?: string;
  initialData?: {
    first_name?: string;
    last_name?: string;
    phone?: string;
    email?: string | null;
    specialty?: string;
    status?: string;
    notes?: string | null;
  };
}

const STATUS_VALUES = ["active", "inactive", "on_leave", "terminated"] as const;

export function TechnicianFormDialog({
  open,
  onOpenChange,
  mode,
  technicianId,
  initialData,
}: TechnicianFormDialogProps) {
  const t = useTranslations("operations");
  const invalidate = useInvalidate();

  const statusOptions = STATUS_VALUES.map((value) => ({
    value,
    label: t(`technicianBoard.technicianStatus.${value}`),
  }));

  const getDefaultFormData = () => ({
    first_name: initialData?.first_name || "",
    last_name: initialData?.last_name || "",
    phone: initialData?.phone || "",
    email: initialData?.email || "",
    specialty: initialData?.specialty || "",
    status: initialData?.status || "active",
    notes: initialData?.notes || "",
  });

  const [formData, setFormData] = useState(getDefaultFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useCreateTechnician({
    mutation: {
      onSuccess: async () => {
        toast.success(t("technicianBoard.form.createSuccess"));
        await invalidate.resource(["technicians"]);
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("technicianBoard.form.createError"));
      },
    },
  });

  const updateMutation = useUpdateTechnician({
    mutation: {
      onSuccess: async () => {
        toast.success(t("technicianBoard.form.updateSuccess"));
        await invalidate.resource(["technicians"]);
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("technicianBoard.form.updateError"));
      },
    },
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (mode === "create" && !formData.first_name.trim()) {
      newErrors.first_name = t("technicianBoard.form.firstNameRequired");
    }
    if (mode === "create" && !formData.phone.trim()) {
      newErrors.phone = t("technicianBoard.form.phoneRequired");
    }
    if (mode === "edit" && !formData.specialty.trim()) {
      newErrors.specialty = t("technicianBoard.form.specialtyRequired");
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (mode === "create") {
      await createMutation.mutateAsync({
        data: {
          first_name: formData.first_name,
          last_name: formData.last_name || undefined,
          phone: formData.phone,
          email: formData.email || null,
          specialty: formData.specialty,
          status: formData.status as "active" | "inactive" | "on_leave" | "terminated",
          notes: formData.notes || null,
        },
      });
    } else if (mode === "edit" && technicianId) {
      await updateMutation.mutateAsync({
        id: technicianId,
        data: {
          specialty: formData.specialty,
          status: formData.status as "active" | "inactive" | "on_leave" | "terminated",
          notes: formData.notes || null,
        },
      });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";
  const helperClass = "mt-1 text-xs text-gray-500";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={
          mode === "create"
            ? t("technicianBoard.form.createTitle")
            : t("technicianBoard.form.editTitle")
        }
        description={
          mode === "create"
            ? t("technicianBoard.form.createDescription")
            : t("technicianBoard.form.editDescription")
        }
      >
        <form onSubmit={handleSubmit}>
          {mode === "create" && (
            <div className="mb-5">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                {t("technicianBoard.form.sectionPersonal")}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    {t("technicianBoard.form.firstNameLabel")}{" "}
                    <span className="text-error-500">*</span>
                  </label>
                  <Input
                    value={formData.first_name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, first_name: e.target.value }))
                    }
                    placeholder={t("technicianBoard.form.firstNamePlaceholder")}
                    error={errors.first_name}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    {t("technicianBoard.form.lastNameLabel")}
                  </label>
                  <Input
                    value={formData.last_name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, last_name: e.target.value }))
                    }
                    placeholder={t("technicianBoard.form.lastNamePlaceholder")}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    {t("technicianBoard.form.phoneLabel")}{" "}
                    <span className="text-error-500">*</span>
                  </label>
                  <Input
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder={t("technicianBoard.form.phonePlaceholder")}
                    error={errors.phone}
                  />
                  <p className={helperClass}>{t("technicianBoard.form.phoneHelper")}</p>
                </div>
                <div>
                  <label className={labelClass}>{t("technicianBoard.form.emailLabel")}</label>
                  <Input
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder={t("technicianBoard.form.emailPlaceholder")}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mb-5">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              {t("technicianBoard.form.sectionSpecialty")}
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  {t("technicianBoard.form.specialtyLabel")}{" "}
                  {mode === "edit" && <span className="text-error-500">*</span>}
                </label>
                <Input
                  value={formData.specialty}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, specialty: e.target.value }))
                  }
                  placeholder={t("technicianBoard.form.specialtyPlaceholder")}
                  error={errors.specialty}
                />
                <p className={helperClass}>{t("technicianBoard.form.specialtyHelper")}</p>
              </div>

              <div>
                <label className={labelClass}>{t("technicianBoard.form.statusLabel")}</label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="focus:border-brand-500 flex h-9 w-full appearance-none rounded-lg border border-gray-300 bg-white px-3 py-1 pr-8 text-sm text-gray-800 transition-colors focus:outline-none"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>{t("technicianBoard.form.notesLabel")}</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder={t("technicianBoard.form.notesPlaceholder")}
                  rows={3}
                  className="focus:border-brand-500 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 transition-colors focus:outline-none"
                />
              </div>
            </div>
          </div>
        </form>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            {t("technicianBoard.form.cancel")}
          </Button>
          <Button size="sm" loading={isLoading} onClick={handleSubmit}>
            {mode === "create"
              ? t("technicianBoard.form.add")
              : t("technicianBoard.form.saveChanges")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
