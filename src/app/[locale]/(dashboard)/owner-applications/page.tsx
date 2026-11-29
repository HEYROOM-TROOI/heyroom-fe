"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Building2, Check, RefreshCw, X } from "lucide-react";
import { useTranslations } from "next-intl";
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
import { useFormat } from "@/lib/i18n/use-format";

const STATUS_FILTER_KEYS = ["PENDING", "APPROVED", "REJECTED"] as const;
const STATUS_BADGE_VARIANTS: Record<
  OwnerApplicationStatus,
  "warning" | "success" | "danger" | "default"
> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  WITHDRAWN: "default",
};

export default function OwnerApplicationsPage() {
  const t = useTranslations("dashboard");
  const fmt = useFormat();
  const [status, setStatus] = useState<OwnerApplicationStatus | "">("PENDING");
  const [rows, setRows] = useState<OwnerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [reloadVersion, setReloadVersion] = useState(0);
  const queryClient = useQueryClient();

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
      toast.error(t("ownerApplications.rejectRequiresNote"));
      return;
    }
    setBusyId(row.id);
    try {
      await reviewOwnerApplication(row.id, { decision, review_note: reviewNote || null });
      toast.success(
        decision === "APPROVED"
          ? t("ownerApplications.approveSuccess")
          : t("ownerApplications.rejectSuccess"),
      );
      // Write bypasses useMutation, so the MutationCache hook can't see it.
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      refresh();
    } catch (error) {
      toast.apiError(error, "Không xử lý được yêu cầu.");
    } finally {
      setBusyId(null);
    }
  };

  const statusFilters = [
    ...(STATUS_FILTER_KEYS as readonly string[]).map((value) => ({
      value,
      label: t(`ownerApplications.statusFilters.${value}`),
    })),
    { value: "", label: t("ownerApplications.statusFilters.all") },
  ];

  return (
    <DataTablePage
      title={t("ownerApplications.title")}
      description={t("ownerApplications.description")}
      icon={<Building2 className="size-4" />}
      actions={
        <Button variant="outline" onClick={refresh} disabled={loading}>
          <RefreshCw className="mr-2 size-4" />
          {t("ownerApplications.refresh")}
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
      emptyTitle={t("ownerApplications.emptyTitle")}
      emptyDescription={t("ownerApplications.emptyDescription")}
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("ownerApplications.colApplicant")}</TableHead>
            <TableHead>{t("ownerApplications.colContact")}</TableHead>
            <TableHead>{t("ownerApplications.colArea")}</TableHead>
            <TableHead>{t("ownerApplications.colExtraInfo")}</TableHead>
            <TableHead>{t("ownerApplications.colStatus")}</TableHead>
            <TableHead className="min-w-64">{t("ownerApplications.colReview")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const applicantName =
              [row.applicant?.first_name, row.applicant?.last_name]
                .filter(Boolean)
                .join(" ") ||
              row.applicant?.username ||
              t("ownerApplications.fallbackApplicantName");
            return (
              <TableRow key={row.id}>
                <TableCell>
                  <div className="font-medium">{applicantName}</div>
                  <div className="text-xs text-slate-500">{row.applicant?.email}</div>
                  <div className="mt-1 text-xs text-slate-400">
                    {fmt.dateTime(row.created_at)}
                  </div>
                </TableCell>
                <TableCell>{row.contact_phone}</TableCell>
                <TableCell>
                  {row.city || t("ownerApplications.noCity")}
                  <div className="text-xs text-slate-500">
                    {row.property_count
                      ? t("ownerApplications.expectedProperties", {
                          count: row.property_count,
                        })
                      : t("ownerApplications.unknownScale")}
                  </div>
                </TableCell>
                <TableCell className="max-w-64 whitespace-normal">
                  {row.message || "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_BADGE_VARIANTS[row.status]}>
                    {t(`ownerApplications.statuses.${row.status}`)}
                  </Badge>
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
                        placeholder={t("ownerApplications.notePlaceholder")}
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
                          {t("ownerApplications.approve")}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === row.id}
                          onClick={() => void review(row, "REJECTED")}
                        >
                          <X className="mr-1 size-4" />
                          {t("ownerApplications.reject")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">
                      {t("ownerApplications.alreadyReviewed")}
                    </span>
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
