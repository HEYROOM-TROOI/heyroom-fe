"use client";

import { Plus, Search, Users, Eye, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebounce } from "@/lib/hooks/use-debounce";
import {
  useDeleteResidentDomain,
  useResidents,
  type ResidentStatus,
} from "@/lib/api/resident-domain";
import { toast } from "@/lib/utils/toast";

const statusKeys: Record<ResidentStatus, string> = {
  ACTIVE: "list.statuses.ACTIVE",
  INACTIVE: "list.statuses.INACTIVE",
  PENDING_INVITE: "list.statuses.PENDING_INVITE",
  MOVED_OUT: "list.statuses.MOVED_OUT",
  ARCHIVED: "list.statuses.ARCHIVED",
};

const statusVariants: Record<
  ResidentStatus,
  "success" | "warning" | "danger" | "info" | "default"
> = {
  ACTIVE: "success",
  INACTIVE: "default",
  PENDING_INVITE: "warning",
  MOVED_OUT: "info",
  ARCHIVED: "danger",
};

function mask(value: string | null): string {
  if (!value) return "—";
  if (value.length <= 4) return "••••";
  return `${value.slice(0, 2)}••••${value.slice(-2)}`;
}

export default function TenantsPage() {
  const t = useTranslations("tenants");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const query = useDebounce(search, 350);
  const params = useMemo(
    () => ({
      page: 1,
      pageSize: 50,
      ...(query ? { search: query } : {}),
      ...(status ? { status: status as ResidentStatus } : {}),
    }),
    [query, status],
  );
  const residents = useResidents(params);
  const deleteResident = useDeleteResidentDomain();
  const rows = residents.data?.data?.rows ?? [];

  const statuses = useMemo(
    () => [
      { value: "", label: t("list.statusAll") },
      ...Object.keys(statusKeys).map((value) => ({
        value,
        label: t(statusKeys[value as ResidentStatus]),
      })),
    ],
    [t],
  );

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(t("list.deleteConfirm", { name }))) return;
    try {
      await deleteResident.mutateAsync(id);
      toast.success(t("list.deleteSuccess"));
    } catch (error) {
      toast.apiError(error, t("list.deleteError"));
    }
  }

  return (
    <DataTablePage
      title={t("list.title")}
      description={t("list.description")}
      icon={<Users className="h-4 w-4" />}
      actions={
        <Link href="/tenants/create">
          <Button leftIcon={<Plus className="h-4 w-4" />}>{t("list.addTenant")}</Button>
        </Link>
      }
      filters={
        <div className="flex flex-wrap items-center gap-3">
          <Input
            className="w-full sm:w-80"
            placeholder={t("list.searchPlaceholder")}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            leftElement={<Search className="h-4 w-4" />}
          />
          <Select
            className="w-full sm:w-52"
            options={statuses}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          />
        </div>
      }
      isLoading={residents.isLoading}
      isEmpty={!residents.isLoading && rows.length === 0}
      emptyTitle={t("list.emptyTitle")}
      emptyDescription={t("list.emptyDescription")}
    >
      {residents.isError ? (
        <div className="text-error-700 p-6 text-sm">{t("list.loadError")}</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("list.columns.fullName")}</TableHead>
              <TableHead>{t("list.columns.contact")}</TableHead>
              <TableHead>{t("list.columns.identity")}</TableHead>
              <TableHead>{t("list.columns.status")}</TableHead>
              <TableHead>{t("list.columns.stay")}</TableHead>
              <TableHead className="text-right">{t("list.columns.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((resident) => {
              const activeStay = resident.stays?.find(
                (stay) => stay.derived_status === "ACTIVE",
              );
              return (
                <TableRow key={resident.id}>
                  <TableCell>
                    <Link
                      href={`/tenants/${resident.id}`}
                      className="text-brand-600 font-semibold hover:underline"
                    >
                      {resident.full_name}
                    </Link>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {resident.id.slice(0, 8)}…
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>{mask(resident.email)}</div>
                    <div className="text-xs text-gray-500">{mask(resident.phone)}</div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {mask(resident.id_number)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariants[resident.status]}>
                      {t(statusKeys[resident.status])}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {activeStay ? (
                      <Badge variant="info">{t("list.hasRoom")}</Badge>
                    ) : (
                      <span className="text-gray-500">{t("list.noRoom")}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Link href={`/tenants/${resident.id}`}>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={t("list.viewAria", { name: resident.full_name })}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t("list.deleteAria", { name: resident.full_name })}
                        onClick={() => void handleDelete(resident.id, resident.full_name)}
                        disabled={deleteResident.isPending}
                      >
                        <Trash2 className="text-error-600 h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </DataTablePage>
  );
}
