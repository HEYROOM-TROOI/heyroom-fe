"use client";

import Link from "next/link";
import { ClipboardCheck, Search } from "lucide-react";
import { useMemo, useState } from "react";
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

const statuses = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "NOT_AVAILABLE", label: "Chưa có" },
  { value: "IN_PROGRESS", label: "Đang xử lý" },
  { value: "AVAILABLE", label: "Đã có hồ sơ" },
];

const labels: Record<
  ResidenceRecordStatus,
  { label: string; variant: "default" | "warning" | "success" }
> = {
  NOT_AVAILABLE: { label: "Chưa có", variant: "default" },
  IN_PROGRESS: { label: "Đang xử lý", variant: "warning" },
  AVAILABLE: { label: "Đã có hồ sơ", variant: "success" },
};

export default function ResidenceRecordsPage() {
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

  return (
    <DataTablePage
      title="Hồ sơ cư trú"
      description="Hồ sơ nội bộ HeyRoom gắn với một cư dân, gồm trạng thái xử lý và tệp minh chứng. Hồ sơ này không tự xác nhận đã khai báo tạm trú với cơ quan nhà nước."
      icon={<ClipboardCheck className="h-4 w-4" />}
      actions={
        <Link href="/tenants/create">
          <Button>Thêm cư dân</Button>
        </Link>
      }
      filters={
        <div className="flex flex-wrap gap-3">
          <Input
            className="w-full sm:w-80"
            placeholder="Tìm theo mã cư dân..."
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
      emptyTitle="Chưa có hồ sơ cư trú"
      emptyDescription="Hồ sơ cư trú sẽ xuất hiện sau khi gắn với cư dân."
    >
      {records.isError ? (
        <div className="text-error-700 p-6 text-sm">
          Không thể tải hồ sơ cư trú. Vui lòng thử lại.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cư dân</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Khoảng thời gian</TableHead>
              <TableHead>Minh chứng</TableHead>
              <TableHead>Cập nhật xử lý</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRows.map((record) => {
              const state = labels[record.status];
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
                    <Badge variant={state.variant}>{state.label}</Badge>
                  </TableCell>
                  <TableCell>
                    {record.residence_start_date ?? "—"}
                    {record.residence_end_date ? ` → ${record.residence_end_date}` : ""}
                  </TableCell>
                  <TableCell>
                    {record.file_ids.length ? (
                      <Badge variant="info">{record.file_ids.length} file</Badge>
                    ) : (
                      <span className="text-gray-500">Chưa có</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {record.submitted_at
                      ? new Date(record.submitted_at).toLocaleString("vi-VN")
                      : record.processing_started_at
                        ? new Date(record.processing_started_at).toLocaleString("vi-VN")
                        : "Chưa bắt đầu"}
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
