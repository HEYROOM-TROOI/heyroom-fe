"use client";

import { ClipboardCheck, Search } from "lucide-react";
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
import { useResidenceRecords, type ResidenceRecordStatus } from "@/lib/api/resident-domain";
import { useFormat } from "@/lib/i18n/use-format";

const statusLabelKeys: Record<ResidenceRecordStatus, string> = {
  NOT_AVAILABLE: "residenceRecords.page.statuses.NOT_AVAILABLE",
  IN_PROGRESS: "residenceRecords.page.statuses.IN_PROGRESS",
  AVAILABLE: "residenceRecords.page.statuses.AVAILABLE",
};

const statusVariants: Record<ResidenceRecordStatus, "default" | "warning" | "success"> = {
  NOT_AVAILABLE: "default",
  IN_PROGRESS: "warning",
  AVAILABLE: "success",
};

export default function ResidenceRecordsPage() {
  const t = useTranslations("contracts");
  const fmt = useFormat();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const params = useMemo(
    () => ({
      page: 1,
      pageSize: 50,
      ...(status ? { status: status as ResidenceRecordStatus } : {}),
    }),
    [status],
  );
  const records = useResidenceRecords(params);
  const rows = records.data?.data?.rows ?? [];
  const filteredRows = debouncedSearch
    ? rows.filter((row) =>
        row.resident_id.toLowerCase().includes(debouncedSearch.toLowerCase()),
      )
    : rows;

  const statuses = useMemo(
    () => [
      { value: "", label: t("residenceRecords.page.statusAll") },
      ...Object.keys(statusLabelKeys).map((value) => ({
        value,
        label: t(statusLabelKeys[value as ResidenceRecordStatus]),
      })),
    ],
    [t],
  );

  return (
    <DataTablePage
      title={t("residenceRecords.page.title")}
      description={t("residenceRecords.page.description")}
      icon={<ClipboardCheck className="h-4 w-4" />}
      actions={
        <Link href="/tenants/create">
          <Button>{t("residenceRecords.page.addTenant")}</Button>
        </Link>
      }
      filters={
        <div className="flex flex-wrap gap-3">
          <Input
            className="w-full sm:w-80"
            placeholder={t("residenceRecords.page.searchPlaceholder")}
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
      isLoading={records.isLoading}
      isEmpty={!records.isLoading && filteredRows.length === 0}
      emptyTitle={t("residenceRecords.page.emptyTitle")}
      emptyDescription={t("residenceRecords.page.emptyDescription")}
    >
      {records.isError ? (
        <div className="text-error-700 p-6 text-sm">
          {t("residenceRecords.page.loadError")}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("residenceRecords.page.columns.resident")}</TableHead>
              <TableHead>{t("residenceRecords.page.columns.status")}</TableHead>
              <TableHead>{t("residenceRecords.page.columns.period")}</TableHead>
              <TableHead>{t("residenceRecords.page.columns.evidence")}</TableHead>
              <TableHead>{t("residenceRecords.page.columns.processedAt")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRows.map((record) => {
              return (
                <TableRow key={record.id}>
                  <TableCell>
                    <Link
                      href={`/tenants/${record.resident_id}`}
                      className="text-brand-600 font-mono text-xs hover:underline"
                    >
                      {record.resident_id}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariants[record.status]}>
                      {t(statusLabelKeys[record.status])}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {record.residence_start_date ?? "—"}
                    {record.residence_end_date ? ` → ${record.residence_end_date}` : ""}
                  </TableCell>
                  <TableCell>
                    {record.file_ids.length ? (
                      <Badge variant="info">
                        {t("residenceRecords.page.fileCount", {
                          count: record.file_ids.length,
                        })}
                      </Badge>
                    ) : (
                      <span className="text-gray-500">
                        {t("residenceRecords.page.noFiles")}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {record.submitted_at
                      ? fmt.dateTime(record.submitted_at)
                      : record.processing_started_at
                        ? fmt.dateTime(record.processing_started_at)
                        : t("residenceRecords.page.notStarted")}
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
