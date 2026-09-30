"use client";

import { useEffect, useState } from "react";
import { Building2, Check, RefreshCw, X } from "lucide-react";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  listOwnerApplications,
  reviewOwnerApplication,
  type OwnerApplication,
  type OwnerApplicationStatus,
} from "@/lib/api/owner-applications";
import { toast } from "@/lib/utils/toast";

const statusFilters = [
  { value: "PENDING", label: "Đang chờ duyệt" },
  { value: "APPROVED", label: "Đã duyệt" },
  { value: "REJECTED", label: "Đã từ chối" },
  { value: "", label: "Tất cả" },
];

const statusBadge: Record<
  OwnerApplicationStatus,
  { label: string; variant: "warning" | "success" | "danger" | "default" }
> = {
  PENDING: { label: "Đang chờ", variant: "warning" },
  APPROVED: { label: "Đã duyệt", variant: "success" },
  REJECTED: { label: "Từ chối", variant: "danger" },
  WITHDRAWN: { label: "Đã rút", variant: "default" },
};

export default function OwnerApplicationsPage() {
  const [status, setStatus] = useState<OwnerApplicationStatus | "">("PENDING");
  const [rows, setRows] = useState<OwnerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    let active = true;
    void listOwnerApplications({ page: 1, pageSize: 100, ...(status ? { status } : {}) })
      .then((response) => {
        if (active) setRows(response.data?.rows ?? []);
      })
      .catch((error) => {
        if (active) toast.apiError(error, "Không tải được yêu cầu chủ trọ.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadVersion, status]);

  const refresh = () => {
    setLoading(true);
    setReloadVersion((version) => version + 1);
  };

  const review = async (row: OwnerApplication, decision: "APPROVED" | "REJECTED") => {
    const reviewNote = notes[row.id]?.trim() ?? "";
    if (decision === "REJECTED" && !reviewNote) {
      toast.error("Nhập lý do trước khi từ chối yêu cầu.");
      return;
    }
    setBusyId(row.id);
    try {
      await reviewOwnerApplication(row.id, { decision, review_note: reviewNote || null });
      toast.success(
        decision === "APPROVED" ? "Đã duyệt và cấp quyền chủ trọ." : "Đã từ chối yêu cầu.",
      );
      refresh();
    } catch (error) {
      toast.apiError(error, "Không xử lý được yêu cầu.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DataTablePage
      title="Yêu cầu đăng ký chủ trọ"
      description="Xác minh yêu cầu trước khi cấp quyền owner. Duyệt sẽ thêm role owner, không tự tạo tài sản."
      icon={<Building2 className="size-4" />}
      actions={
        <Button variant="outline" onClick={refresh} disabled={loading}>
          <RefreshCw className="mr-2 size-4" />
          Làm mới
        </Button>
      }
      filters={
        <Select
          className="w-full sm:w-56"
          options={statusFilters}
          value={status}
          onChange={(event) => {
            setLoading(true);
            setStatus(event.target.value as OwnerApplicationStatus | "");
          }}
        />
      }
      isLoading={loading}
      isEmpty={!loading && rows.length === 0}
      emptyTitle="Không có yêu cầu"
      emptyDescription="Yêu cầu chủ trọ sẽ xuất hiện tại đây sau khi người dùng gửi đăng ký."
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Người đăng ký</TableHead>
            <TableHead>Liên hệ</TableHead>
            <TableHead>Khu vực / quy mô</TableHead>
            <TableHead>Thông tin thêm</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="min-w-64">Xử lý</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const state = statusBadge[row.status];
            const applicantName =
              [row.applicant?.first_name, row.applicant?.last_name]
                .filter(Boolean)
                .join(" ") ||
              row.applicant?.username ||
              "Người dùng";
            return (
              <TableRow key={row.id}>
                <TableCell>
                  <div className="font-medium">{applicantName}</div>
                  <div className="text-xs text-slate-500">{row.applicant?.email}</div>
                  <div className="mt-1 text-xs text-slate-400">
                    {new Date(row.created_at).toLocaleString("vi-VN")}
                  </div>
                </TableCell>
                <TableCell>{row.contact_phone}</TableCell>
                <TableCell>
                  {row.city || "Chưa cung cấp"}
                  <div className="text-xs text-slate-500">
                    {row.property_count
                      ? `${row.property_count} cơ sở dự kiến`
                      : "Chưa rõ quy mô"}
                  </div>
                </TableCell>
                <TableCell className="max-w-64 whitespace-normal">
                  {row.message || "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={state.variant}>{state.label}</Badge>
                  {row.review_note && (
                    <p className="mt-1 max-w-48 text-xs text-slate-500">{row.review_note}</p>
                  )}
                </TableCell>
                <TableCell>
                  {row.status === "PENDING" ? (
                    <div className="space-y-2">
                      <Textarea
                        rows={2}
                        maxLength={3000}
                        placeholder="Ghi chú; bắt buộc nếu từ chối"
                        value={notes[row.id] ?? ""}
                        onChange={(event) =>
                          setNotes((current) => ({ ...current, [row.id]: event.target.value }))
                        }
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          disabled={busyId === row.id}
                          onClick={() => void review(row, "APPROVED")}
                        >
                          <Check className="mr-1 size-4" />
                          Duyệt
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === row.id}
                          onClick={() => void review(row, "REJECTED")}
                        >
                          <X className="mr-1 size-4" />
                          Từ chối
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Đã xử lý bởi quản trị viên</span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </DataTablePage>
  );
}
