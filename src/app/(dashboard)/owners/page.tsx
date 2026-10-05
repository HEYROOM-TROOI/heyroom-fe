"use client";

import { useState } from "react";
import { Building2, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/ui/pagination";
import { useGetOwnerDirectory } from "@/api/endpoints/owner-directory";
import { useDebounce } from "@/lib/hooks/use-debounce";
import { formatDateTime } from "@/lib/utils";

export default function OwnersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const debouncedSearch = useDebounce(search, 300);
  const query = useGetOwnerDirectory(
    { page, pageSize, ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}) },
    { query: { staleTime: 30_000 } },
  );
  const result = query.data?.data;
  const owners = result?.rows ?? [];
  const total = result?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Danh bạ chủ trọ"
        description="Mỗi chủ trọ là một tài khoản cá nhân được cấp capability Owner sau khi duyệt hồ sơ. Quyền quản lý tài sản vẫn do backend giới hạn theo chủ sở hữu."
      />
      <DataTablePage
        title="Chủ trọ đã được cấp quyền"
        description="Danh sách lấy từ role assignment hiện hành; hồ sơ đang chờ duyệt nằm riêng trong Yêu cầu chủ trọ."
        icon={<Building2 className="h-4 w-4" />}
        filters={
          <Input
            className="w-full sm:w-80"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Tìm theo tên, email hoặc số điện thoại"
            leftElement={<Search className="h-4 w-4" />}
          />
        }
        isLoading={query.isLoading}
        isEmpty={!query.isLoading && !query.isError && owners.length === 0}
        emptyTitle="Chưa có chủ trọ phù hợp"
        emptyDescription="Hồ sơ mới gửi hoặc đang chờ duyệt được quản lý trong mục Yêu cầu chủ trọ."
      >
        {query.isError ? (
          <div role="alert" className="p-6 text-sm text-rose-800">
            Không tải được danh bạ chủ trọ. Thử tải lại sau khi kiểm tra quyền quản trị.
          </div>
        ) : owners.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Chủ trọ</TableHead>
                <TableHead>Liên hệ</TableHead>
                <TableHead>Trạng thái tài khoản</TableHead>
                <TableHead>Được cấp quyền Owner</TableHead>
                <TableHead>Cơ sở</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {owners.map((row) => (
                <TableRow key={row.user_id}>
                  <TableCell>
                    <div className="font-medium text-slate-900">
                      {[row.first_name, row.last_name].filter(Boolean).join(" ") ||
                        row.username ||
                        "Chưa cập nhật tên"}
                    </div>
                    <div className="text-xs text-slate-500">{row.email}</div>
                  </TableCell>
                  <TableCell>{row.phone ?? "Chưa có số điện thoại"}</TableCell>
                  <TableCell>
                    <Badge variant={row.status === "active" ? "success" : "secondary"}>
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {row.owner_since ? formatDateTime(row.owner_since) : "—"}
                  </TableCell>
                  <TableCell>
                    {row.property_count} tổng
                    {row.active_property_count !== row.property_count
                      ? ` · ${row.active_property_count} đang hoạt động`
                      : ""}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : null}
      </DataTablePage>
      {totalPages > 1 ? (
        <Pagination meta={{ page, pageSize, total, totalPages }} onPageChange={setPage} />
      ) : null}
    </div>
  );
}
