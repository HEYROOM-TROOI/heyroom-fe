"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Pencil, Plus, Trash2, Wrench } from "lucide-react";
import {
  useCreateTechnician,
  useDeleteTechnician,
  useListTechnicians,
  useUpdateTechnician,
} from "@/api/endpoints/incident";
import type { Technician } from "@/api/models";
import { PhoneLink, useRefreshIncidents } from "@/components/incidents/incident-ui";
import { DashboardError } from "@/app/[locale]/(dashboard)/dashboard/_components/DashboardUi";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/i18n/navigation";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

/** Landlord: a phone book of repairers. Admin: HeyRoom's own technicians. Two separate lists. */
export default function TechnicianBoardPage() {
  const t = useTranslations("operations.technicians");
  const fmt = useFormat();
  const admin = useWorkspaceRole() === "admin";
  const side = admin ? "admin" : "owner";
  const team = admin ? "HEYROOM" : "OWNER";
  const refresh = useRefreshIncidents();
  const list = useListTechnicians({ team });
  const rows = list.data?.data?.rows ?? [];
  const [editing, setEditing] = useState<Technician | "new" | null>(null);
  const [removing, setRemoving] = useState<Technician | null>(null);
  const remove = useDeleteTechnician({
    mutation: {
      onSuccess: async () => {
        await refresh();
        toast.success(t("removedToast"));
        setRemoving(null);
      },
      onError: (error) => toast.apiError(error),
    },
  });
  const add = (
    <Button size="lg" leftIcon={<Plus />} onClick={() => setEditing("new")}>
      {t(`add.${side}`)}
    </Button>
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t(`title.${side}`)}
        description={t(`description.${side}`)}
        actions={rows.length ? add : undefined}
      />
      {list.isError ? (
        <DashboardError onRetry={() => void list.refetch()} />
      ) : list.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : rows.length === 0 ? (
        <EmptyState
          className="rounded-2xl border border-dashed bg-white"
          icon={<Wrench className="size-7" />}
          title={t(`emptyTitle.${side}`)}
          description={t(`empty.${side}`)}
          action={add}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{row.name}</p>
                  {row.specialty ? (
                    <p className="truncate text-sm text-slate-500">{row.specialty}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={t("edit", { name: row.name })}
                    onClick={() => setEditing(row)}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={t("remove", { name: row.name })}
                    onClick={() => setRemoving(row)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
              <p className="mt-2 text-base">
                <PhoneLink phone={row.phone} />
              </p>
              {row.notes ? (
                <p className="mt-2 text-sm break-words whitespace-pre-line text-slate-600">
                  {row.notes}
                </p>
              ) : null}
              <div className="mt-4 border-t pt-3">
                <p className="text-xs text-slate-500">
                  {row.jobs.length ? t("jobs", { count: row.jobs.length }) : t("noJobs")}
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {row.jobs.map((job) => (
                    <li key={job.id} className="text-sm">
                      <Link
                        href={
                          admin ? `/admin/messages?c=${job.id}` : `/owner/incidents/${job.id}`
                        }
                        className="block truncate font-medium text-[#123b70] hover:underline"
                      >
                        {job.title || t("untitled")}
                      </Link>
                      <span className="block truncate text-xs text-slate-500">
                        {[job.place, job.scheduled_at ? fmt.dateTime(job.scheduled_at) : null]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing ? (
        <TechnicianDialog
          row={editing === "new" ? null : editing}
          team={team}
          onClose={() => setEditing(null)}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(removing)}
        onOpenChange={(open) => !open && setRemoving(null)}
        variant="delete"
        title={t("remove", { name: removing?.name ?? "" })}
        description={t("removeHint")}
        isLoading={remove.isPending}
        onConfirm={() => removing && remove.mutate({ id: removing.id })}
      />
    </div>
  );
}

function TechnicianDialog({
  row,
  team,
  onClose,
}: {
  row: Technician | null;
  team: "OWNER" | "HEYROOM";
  onClose: () => void;
}) {
  const t = useTranslations("operations.technicians");
  const side = team === "HEYROOM" ? "admin" : "owner";
  const refresh = useRefreshIncidents();
  const [name, setName] = useState(row?.name ?? "");
  const [phone, setPhone] = useState(row?.phone ?? "");
  const [specialty, setSpecialty] = useState(row?.specialty ?? "");
  const [notes, setNotes] = useState(row?.notes ?? "");
  const mutation = {
    onSuccess: async () => {
      await refresh();
      toast.success(t("savedToast"));
      onClose();
    },
    onError: (error: unknown) => toast.apiError(error),
  };
  const create = useCreateTechnician({ mutation });
  const update = useUpdateTechnician({ mutation });
  const submit = () => {
    const data = {
      name: name.trim(),
      phone: phone.trim(),
      specialty: specialty.trim() || null,
      notes: notes.trim() || null,
    };
    if (row) update.mutate({ id: row.id, data });
    else create.mutate({ data: { ...data, team } });
  };

  return (
    <FormDialog
      title={row ? t("edit", { name: row.name }) : t(`add.${side}`)}
      description={t("formHint")}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            loading={create.isPending || update.isPending}
            disabled={name.trim().length < 2 || phone.trim().length < 8}
            onClick={submit}
          >
            {t("save")}
          </Button>
        </>
      }
    >
      <Input
        label={t("name")}
        value={name}
        maxLength={150}
        onChange={(event) => setName(event.target.value)}
      />
      <Input
        label={t("phone")}
        type="tel"
        value={phone}
        maxLength={20}
        onChange={(event) => setPhone(event.target.value)}
      />
      <Input
        label={t("specialty")}
        placeholder={t(`specialtyPlaceholder.${side}`)}
        value={specialty}
        maxLength={100}
        onChange={(event) => setSpecialty(event.target.value)}
      />
      <label className="block space-y-1.5 text-sm font-medium text-slate-700">
        {t("notes")}
        <Textarea
          rows={2}
          maxLength={1000}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </label>
    </FormDialog>
  );
}
