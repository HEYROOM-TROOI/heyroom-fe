"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Plus, Users, Wrench, Clock, CheckCircle2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TechnicianCard } from "./_components/TechnicianCard";
import { TechnicianFormDialog } from "./_components/TechnicianFormDialog";
import { priorityConfig, statusConfig } from "./_constants";
import { useGetTechnicians, useDeleteTechnician } from "@/api/endpoints/technicians";
import { useGetIncidents } from "@/api/endpoints/incidents";
import { buildIncidentFilters } from "./_utils/buildFilters";
import { useInvalidate } from "@/lib/query";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import type { Technician as ApiTechnician } from "@/api/models";
import type { Technician } from "./_types";

export default function TechnicianBoardPage() {
  const t = useTranslations("operations");
  const invalidate = useInvalidate();
  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    mode: "create" | "edit";
    technicianId?: string;
  }>({ open: false, mode: "create" });
  const [confirmDelete, setConfirmDelete] = useState<{
    open: boolean;
    id: string;
    name: string;
  } | null>(null);

  // Fetch all technicians (not just active) for full CRUD management
  const { data: techniciansData, isLoading: isLoadingTechnicians } = useGetTechnicians({
    filters: "deleted_at==null",
    sortOrder: "desc",
    sortField: "created_at",
    pageSize: 100,
  });
  const { data: incidentsData, isLoading: isLoadingIncidents } = useGetIncidents({
    filters: buildIncidentFilters({
      statuses: ["new", "in_progress", "assigned", "pending_material"],
    }),
    page: 1,
    pageSize: 100,
    sortField: "created_at",
    sortOrder: "desc",
  });

  const deleteMutation = useDeleteTechnician({
    mutation: {
      onSuccess: async () => {
        toast.success(t("technicianBoard.page.deleteSuccess"));
        await invalidate.resource(["technicians"]);
        setConfirmDelete(null);
      },
      onError: (error: unknown) => {
        toast.apiError(error, t("technicianBoard.page.deleteError"));
      },
    },
  });

  // Transform data to match old structure
  const technicians = useMemo<Technician[]>(() => {
    const rawTechnicians = techniciansData?.data?.rows || [];
    const allIncidents = incidentsData?.data?.rows || [];

    return rawTechnicians.map((tech) => {
      const techIncidents = allIncidents.filter(
        (incident) => incident.technician_id === tech.id,
      );

      const specialties = Array.from(
        new Set(
          techIncidents.map((inc) => inc.type_name).filter((name): name is string => !!name),
        ),
      );

      const issues = techIncidents.map((incident) => ({
        id: incident.id,
        title: incident.title,
        room: incident.room_name || incident.code || "-",
        priority: incident.priority,
        status: incident.status,
      }));

      return {
        id: tech.id,
        name: tech.full_name,
        phone: tech.phone || tech.email || "",
        specialties:
          specialties.length > 0
            ? specialties
            : [tech.specialty || t("technicianBoard.page.noSpecialty")],
        issues,
      };
    });
  }, [techniciansData, incidentsData, t]);

  // Compute summary stats
  const summaryStats = useMemo(() => {
    const total = technicians.length;
    const totalIssues = technicians.reduce((sum, t) => sum + t.issues.length, 0);
    const activeTechs = technicians.filter((t) => t.issues.length > 0).length;
    const idleTechs = technicians.filter((t) => t.issues.length === 0).length;

    return { total, totalIssues, activeTechs, idleTechs };
  }, [technicians]);

  const rawTechniciansMap = useMemo(() => {
    const map = new Map<string, ApiTechnician>();
    techniciansData?.data?.rows?.forEach((tech) => map.set(tech.id, tech));
    return map;
  }, [techniciansData]);

  const handleEdit = (id: string) => {
    const tech = rawTechniciansMap.get(id);
    if (!tech) return;
    setFormDialog({ open: true, mode: "edit", technicianId: id });
  };

  const handleDelete = (id: string, name: string) => {
    setConfirmDelete({ open: true, id, name });
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteMutation.mutateAsync({ id: confirmDelete.id });
    } catch {
      // handled in onError
    }
  };

  const isLoading = isLoadingTechnicians || isLoadingIncidents;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-gray-500">{t("technicianBoard.page.breadcrumbHome")}</span>
          <span className="text-gray-400">/</span>
          <span className="font-medium text-gray-800">{t("technicianBoard.page.title")}</span>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold tracking-tight text-gray-800">
            {t("technicianBoard.page.title")}
          </h1>
          <p className="mt-1 text-sm text-gray-500">{t("technicianBoard.page.loading")}</p>
        </div>
        <div className="relative py-12">
          <Spinner />
        </div>
      </div>
    );
  }

  const editingTech: ApiTechnician | undefined =
    formDialog.mode === "edit" && formDialog.technicianId
      ? rawTechniciansMap.get(formDialog.technicianId)
      : undefined;

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm">
        <Link
          href="/dashboard"
          className="text-gray-500 transition-colors hover:text-gray-700"
        >
          {t("technicianBoard.page.breadcrumbHome")}
        </Link>
        <span className="text-gray-400">/</span>
        <span className="font-medium text-gray-800">{t("technicianBoard.page.title")}</span>
      </nav>

      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "var(--gradient-mesh)" }}
        />
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-brand-50 text-brand-500 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-800">
                {t("technicianBoard.page.title")}
              </h1>
              <p className="mt-0.5 text-sm text-gray-500">
                {t("technicianBoard.page.description")}
              </p>
            </div>
          </div>
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setFormDialog({ open: true, mode: "create" })}
          >
            {t("technicianBoard.page.addButton")}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: t("technicianBoard.page.statTotal"),
            value: summaryStats.total,
            icon: <Users className="h-5 w-5" />,
            accent: "primary" as const,
          },
          {
            label: t("technicianBoard.page.statActive"),
            value: summaryStats.activeTechs,
            icon: <Wrench className="h-5 w-5" />,
            accent: "warning" as const,
          },
          {
            label: t("technicianBoard.page.statIdle"),
            value: summaryStats.idleTechs,
            icon: <Clock className="h-5 w-5" />,
            accent: "neutral" as const,
          },
          {
            label: t("technicianBoard.page.statIssues"),
            value: summaryStats.totalIssues,
            icon: <CheckCircle2 className="h-5 w-5" />,
            accent: "success" as const,
          },
        ].map((card, i) => {
          const styles = {
            primary: { iconBg: "bg-brand-50", iconColor: "text-brand-500" },
            success: { iconBg: "bg-success-50", iconColor: "text-success-600" },
            warning: { iconBg: "bg-warning-50", iconColor: "text-warning-500" },
            danger: { iconBg: "bg-error-50", iconColor: "text-error-500" },
            neutral: { iconBg: "bg-gray-100", iconColor: "text-gray-500" },
          }[card.accent];

          return (
            <div key={i} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-xl",
                  styles.iconBg,
                )}
              >
                <span className={styles.iconColor}>{card.icon}</span>
              </div>
              <div className="mt-4">
                <h4 className="text-2xl font-bold text-gray-800 tabular-nums">{card.value}</h4>
                <p className="mt-1 text-sm text-gray-500">{card.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Technician Cards Grid */}
      {technicians.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {technicians.map((tech) => (
            <TechnicianCard
              key={tech.id}
              technician={tech}
              priorityConfig={priorityConfig}
              statusConfig={statusConfig}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-gray-200 bg-white py-20 shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gray-200 bg-gray-50">
            <UserPlus className="h-7 w-7 text-gray-400" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-800">
              {t("technicianBoard.page.emptyTitle")}
            </p>
            <p className="mt-1 max-w-sm text-sm text-gray-500">
              {t("technicianBoard.page.emptyDescription")}
            </p>
          </div>
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setFormDialog({ open: true, mode: "create" })}
          >
            {t("technicianBoard.page.addButton")}
          </Button>
        </div>
      )}

      <TechnicianFormDialog
        key={formDialog.mode + (formDialog.technicianId || "")}
        open={formDialog.open}
        onOpenChange={(open) => setFormDialog((prev) => ({ ...prev, open }))}
        mode={formDialog.mode}
        technicianId={formDialog.technicianId}
        initialData={
          editingTech
            ? {
                first_name: editingTech.full_name ?? undefined,
                last_name: undefined,
                phone: editingTech.phone ?? undefined,
                email: editingTech.email,
                specialty: editingTech.specialty,
                status: editingTech.status,
                notes: editingTech.notes,
              }
            : undefined
        }
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
        variant="delete"
        title={t("technicianBoard.page.deleteTitle")}
        description={t("technicianBoard.page.deleteDescription", {
          name: confirmDelete?.name ?? "",
        })}
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
