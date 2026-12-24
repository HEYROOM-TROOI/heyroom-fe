"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  useCreateIncidentType,
  useDeleteIncidentType,
  useListIncidentTypes,
  useUpdateIncidentType,
} from "@/api/endpoints/incident";
import type { IncidentType } from "@/api/models";
import { useRefreshIncidents } from "@/components/incidents/incident-ui";
import { DashboardError } from "@/app/[locale]/(dashboard)/dashboard/_components/DashboardUi";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { getBillingProperties } from "@/lib/api/billing";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { toast } from "@/lib/utils/toast";

/** Admin keeps the list every landlord starts with; a landlord may add names for one of their properties. */
export default function IncidentTypesPage() {
  const t = useTranslations("operations.incidentTypes");
  const role = useWorkspaceRole();
  const admin = role === "admin";
  const refresh = useRefreshIncidents();
  const list = useListIncidentTypes();
  const rows = list.data?.data?.rows ?? [];
  const [editing, setEditing] = useState<IncidentType | "new" | null>(null);
  const [removing, setRemoving] = useState<IncidentType | null>(null);
  const remove = useDeleteIncidentType({
    mutation: {
      onSuccess: async () => {
        await refresh();
        toast.success(t("removedToast"));
        setRemoving(null);
      },
      onError: (error) => toast.apiError(error),
    },
  });
  const groups = [
    { key: "own", rows: rows.filter((row) => row.property_id) },
    { key: "shared", rows: rows.filter((row) => !row.property_id) },
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t(admin ? "descriptionAdmin" : "descriptionOwner")}
        actions={
          admin || role === "owner" ? (
            <Button size="lg" leftIcon={<Plus />} onClick={() => setEditing("new")}>
              {t("add")}
            </Button>
          ) : undefined
        }
      />
      {list.isError ? (
        <DashboardError onRetry={() => void list.refetch()} />
      ) : list.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : (
        groups
          .filter((group) => group.rows.length)
          .map((group) => (
            <section key={group.key} className="overflow-hidden rounded-2xl border bg-white">
              <h2 className="border-b bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700">
                {t(`group.${group.key}`)}
              </h2>
              <ul className="divide-y">
                {group.rows.map((row) => (
                  <li
                    key={row.id}
                    className="flex min-h-14 items-center justify-between gap-3 px-5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{row.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {[
                          row.property_name,
                          row.description,
                          row.incident_count ? t("used", { count: row.incident_count }) : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    {row.can_edit ? (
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
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))
      )}
      {editing ? (
        <TypeDialog
          row={editing === "new" ? null : editing}
          admin={admin}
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

function TypeDialog({
  row,
  admin,
  onClose,
}: {
  row: IncidentType | null;
  admin: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("operations.incidentTypes");
  const refresh = useRefreshIncidents();
  const [name, setName] = useState(row?.name ?? "");
  const [description, setDescription] = useState(row?.description ?? "");
  const [chosen, setChosen] = useState("");
  const choosing = !admin && !row;
  const properties = useQuery({
    queryKey: ["/api/v1/properties", "billing"],
    queryFn: ({ signal }) => getBillingProperties(signal),
    enabled: choosing,
  });
  const propertyRows = properties.data?.data?.rows ?? [];
  const propertyId = chosen || (propertyRows.length === 1 ? propertyRows[0]!.id : "");
  const mutation = {
    onSuccess: async () => {
      await refresh();
      toast.success(t("savedToast"));
      onClose();
    },
    onError: (error: unknown) => toast.apiError(error),
  };
  const create = useCreateIncidentType({ mutation });
  const update = useUpdateIncidentType({ mutation });
  const submit = () => {
    const data = { name: name.trim(), description: description.trim() || null };
    if (row) update.mutate({ id: row.id, data });
    else create.mutate({ data: admin ? data : { ...data, property_id: propertyId } });
  };

  return (
    <FormDialog
      title={row ? t("edit", { name: row.name }) : t("add")}
      description={t(admin ? "formHintAdmin" : "formHintOwner")}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            loading={create.isPending || update.isPending}
            disabled={name.trim().length < 2 || (choosing && !propertyId)}
            onClick={submit}
          >
            {t("save")}
          </Button>
        </>
      }
    >
      {choosing ? (
        <Select
          label={t("property")}
          options={propertyRows.map((property) => ({
            value: property.id,
            label: property.name,
          }))}
          value={propertyId}
          onValueChange={setChosen}
          placeholder={t("propertyPlaceholder")}
        />
      ) : null}
      <Input
        label={t("name")}
        value={name}
        maxLength={100}
        onChange={(event) => setName(event.target.value)}
      />
      <Input
        label={t("descriptionLabel")}
        value={description}
        maxLength={1000}
        onChange={(event) => setDescription(event.target.value)}
      />
    </FormDialog>
  );
}
