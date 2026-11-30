"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarClock,
  Check,
  CheckCheck,
  Clock3,
  ListFilter,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  usePropertyInquiries,
  useReviewPropertyInquiry,
  type InquiryStatus,
  type PropertyInquiry,
} from "@/lib/api/public-marketplace";
import { toast } from "@/lib/utils/toast";
import { formatErrorForToast, parseApiError } from "@/lib/utils/api-error";
import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { workspaceFromPath } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";

const STATUS_VALUES: InquiryStatus[] = ["PENDING", "ACCEPTED", "DECLINED", "COMPLETED"];

const FILTER_STYLE: Record<InquiryStatus | "", { icon: typeof Check; dot: string }> = {
  "": { icon: ListFilter, dot: "bg-slate-400" },
  PENDING: { icon: Clock3, dot: "bg-amber-500" },
  ACCEPTED: { icon: Check, dot: "bg-emerald-500" },
  DECLINED: { icon: X, dot: "bg-rose-500" },
  COMPLETED: { icon: CheckCheck, dot: "bg-sky-500" },
};

export default function PropertyInquiriesPage() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const initialStatus =
    statusParam && (STATUS_VALUES as readonly string[]).includes(statusParam)
      ? (statusParam as InquiryStatus)
      : null;
  return (
    <PropertyInquiriesPageInner key={searchParams.toString()} initialStatus={initialStatus} />
  );
}

function PropertyInquiriesPageInner({
  initialStatus,
}: {
  initialStatus: InquiryStatus | null;
}) {
  const t = useTranslations("content");
  const fmt = useFormat();
  const pathname = usePathname();
  const workspace = workspaceFromPath(pathname);
  const isOwnerWorkspace = workspace === "owner";
  const [status, setStatus] = useState<InquiryStatus | "">(
    () => initialStatus ?? (isOwnerWorkspace ? "PENDING" : ""),
  );
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({});
  const [pendingApproval, setPendingApproval] = useState<PropertyInquiry | null>(null);
  const inquiriesQuery = usePropertyInquiries(status || undefined);
  const reviewMutation = useReviewPropertyInquiry();
  const rows = inquiriesQuery.data?.data?.rows ?? [];

  // Filter values are raw API enums; labels resolve via t() at render time.
  const statusLabel = (value: InquiryStatus | ""): string =>
    value ? t(`propertyInquiries.status.${value}`) : t("propertyInquiries.status.all");
  const filters = ["", ...STATUS_VALUES] as const;

  function localDate(value: string | null): string {
    if (!value) return t("propertyInquiries.noTime");
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? t("propertyInquiries.invalidTime")
      : fmt.dateTime(date);
  }

  async function review(
    row: PropertyInquiry,
    nextStatus: "ACCEPTED" | "DECLINED" | "COMPLETED",
  ): Promise<boolean> {
    const ownerNote = notes[row.id]?.trim() ?? "";
    setActionErrors((current) => ({ ...current, [row.id]: "" }));
    if (nextStatus === "DECLINED" && !ownerNote) {
      toast.error(t("propertyInquiries.review.declineNoteRequired"));
      return false;
    }
    try {
      await reviewMutation.mutateAsync({
        id: row.id,
        status: nextStatus,
        version: row.version,
        owner_note: ownerNote || null,
      });
      toast.success(
        nextStatus === "ACCEPTED"
          ? row.request_type === "RENTAL"
            ? t("propertyInquiries.review.successRental")
            : t("propertyInquiries.review.successViewing")
          : nextStatus === "DECLINED"
            ? t("propertyInquiries.review.successDeclined")
            : t("propertyInquiries.review.successCompleted"),
      );
      return true;
    } catch (error) {
      const parsedMessage = formatErrorForToast(parseApiError(error));
      const message =
        parsedMessage && parsedMessage !== "Conflict"
          ? parsedMessage
          : t("propertyInquiries.review.conflict");
      setActionErrors((current) => ({ ...current, [row.id]: message }));
      toast.error(message);
      await inquiriesQuery.refetch();
      return false;
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[.16em] text-[#b85e15]">
            PUBLIC MARKETPLACE
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-950">
            {isOwnerWorkspace
              ? t("propertyInquiries.titleOwner")
              : t("propertyInquiries.titleAdmin")}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {isOwnerWorkspace
              ? t("propertyInquiries.descriptionOwner")
              : t("propertyInquiries.descriptionAdmin")}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => void inquiriesQuery.refetch()}
          disabled={inquiriesQuery.isFetching}
        >
          <RefreshCw
            className={`mr-2 size-4 ${inquiriesQuery.isFetching ? "animate-spin" : ""}`}
          />
          {t("propertyInquiries.refresh")}
        </Button>
      </header>

      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <div
          className="inline-flex min-w-max items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
          role="group"
          aria-label={t("propertyInquiries.filterGroupLabel")}
        >
          {filters.map((value) => {
            const { icon: Icon, dot } = FILTER_STYLE[value];
            const active = status === value;
            return (
              <button
                key={value || "ALL"}
                type="button"
                aria-pressed={active}
                onClick={() => setStatus(value)}
                className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-all focus-visible:ring-2 focus-visible:ring-[#123b70]/40 focus-visible:outline-none ${
                  active
                    ? "bg-white text-[#123b70] shadow-sm ring-1 ring-slate-200"
                    : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`size-4 ${active ? "text-[#123b70]" : "text-slate-400"}`}
                  aria-hidden="true"
                />
                {statusLabel(value)}
                {active && value ? (
                  <span className={`size-1.5 rounded-full ${dot}`} aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {inquiriesQuery.isLoading ? (
        <div
          aria-busy="true"
          aria-label={t("propertyInquiries.loading")}
          className="space-y-3"
        >
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-52 animate-pulse border border-slate-200 bg-white" />
          ))}
        </div>
      ) : inquiriesQuery.isError ? (
        <div
          role="alert"
          className="border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
        >
          {t("propertyInquiries.loadError")}
          <button
            type="button"
            onClick={() => void inquiriesQuery.refetch()}
            className="ml-2 font-semibold underline"
          >
            {t("propertyInquiries.retry")}
          </button>
        </div>
      ) : rows.length ? (
        <div className="space-y-4">
          {rows.map((row) => (
            <article
              key={row.id}
              className="border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#b85e15] uppercase">
                    {row.request_type === "VIEWING"
                      ? t("propertyInquiries.type.VIEWING")
                      : t("propertyInquiries.type.RENTAL")}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-950">
                    {row.property_name || t("propertyInquiries.fallbackProperty")}
                    {row.room_name ? ` · ${row.room_name}` : ""}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {t("propertyInquiries.sentAt", { date: localDate(row.created_at) })}
                  </p>
                </div>
                <Badge
                  variant={
                    row.status === "PENDING"
                      ? "warning"
                      : row.status === "ACCEPTED"
                        ? "success"
                        : row.status === "DECLINED"
                          ? "danger"
                          : "default"
                  }
                >
                  {statusLabel(row.status)}
                </Badge>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <a
                  className="flex items-center gap-2 text-sm text-slate-700 hover:text-[#123b70]"
                  href={`tel:${encodeURIComponent(row.contact_phone)}`}
                >
                  <Phone className="size-4 text-slate-400" />
                  {row.contact_phone}
                </a>
                <a
                  className="flex items-center gap-2 text-sm text-slate-700 hover:text-[#123b70]"
                  href={`mailto:${encodeURIComponent(row.contact_email)}`}
                >
                  <Mail className="size-4 text-slate-400" />
                  {row.contact_email}
                </a>
                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <MapPin className="size-4 text-slate-400" />
                  {row.contact_name}
                </p>
                {row.request_type === "VIEWING" && (
                  <p className="flex items-center gap-2 text-sm text-slate-700">
                    <CalendarClock className="size-4 text-slate-400" />
                    {localDate(row.preferred_at)}
                  </p>
                )}
              </div>
              {row.message && (
                <div className="mt-4 flex gap-2 border-l-2 border-[#d4b184] bg-[#fbfaf7] p-3 text-sm leading-6 text-slate-700">
                  <MessageCircle className="mt-1 size-4 shrink-0 text-[#8a5a22]" />
                  <p className="whitespace-pre-line">{row.message}</p>
                </div>
              )}
              {row.owner_note && (
                <p className="mt-3 text-sm text-slate-600">
                  {t("propertyInquiries.ownerNote", { note: row.owner_note })}
                </p>
              )}
              {actionErrors[row.id] ? (
                <div
                  role="alert"
                  className="mt-4 border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-900"
                >
                  <p className="font-semibold">{t("propertyInquiries.actionErrorTitle")}</p>
                  <p className="mt-1">{actionErrors[row.id]}</p>
                </div>
              ) : null}

              {isOwnerWorkspace && row.status === "PENDING" ? (
                <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-end sm:justify-between">
                  <label className="block w-full space-y-1.5 text-sm font-medium text-slate-700 sm:max-w-xl">
                    {t("propertyInquiries.review.noteLabel")}
                    {
                      <span className="font-normal text-slate-500">
                        {" "}
                        {t("propertyInquiries.review.noteRequiredHint")}
                      </span>
                    }
                    <Textarea
                      rows={2}
                      maxLength={2000}
                      value={notes[row.id] ?? ""}
                      onChange={(event) =>
                        setNotes((current) => ({ ...current, [row.id]: event.target.value }))
                      }
                      placeholder={t("propertyInquiries.review.notePlaceholder")}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    <Button
                      onClick={() =>
                        row.request_type === "RENTAL"
                          ? setPendingApproval(row)
                          : void review(row, "ACCEPTED")
                      }
                      disabled={reviewMutation.isPending}
                    >
                      <Check className="mr-2 size-4" />
                      {row.request_type === "RENTAL"
                        ? t("propertyInquiries.review.acceptProfile")
                        : t("propertyInquiries.review.accept")}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => void review(row, "DECLINED")}
                      disabled={reviewMutation.isPending}
                    >
                      <X className="mr-2 size-4" />
                      {t("propertyInquiries.review.decline")}
                    </Button>
                  </div>
                </div>
              ) : isOwnerWorkspace && row.status === "ACCEPTED" ? (
                <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => void review(row, "COMPLETED")}
                    disabled={reviewMutation.isPending}
                  >
                    <Clock3 className="mr-2 size-4" />
                    {t("propertyInquiries.review.markCompleted")}
                  </Button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <MessageCircle className="mx-auto size-7 text-slate-400" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            {status
              ? t("propertyInquiries.empty.filteredTitle", { status: statusLabel(status) })
              : t("propertyInquiries.empty.allTitle")}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
            {t("propertyInquiries.empty.description")}
          </p>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(pendingApproval)}
        onOpenChange={(open) => {
          if (!open) setPendingApproval(null);
        }}
        title={t("propertyInquiries.review.dialogTitle")}
        description={t("propertyInquiries.review.dialogDescription")}
        confirmLabel={t("propertyInquiries.review.dialogConfirm")}
        isLoading={reviewMutation.isPending}
        onConfirm={() => {
          if (!pendingApproval) return;
          void review(pendingApproval, "ACCEPTED").then((succeeded) => {
            if (succeeded) setPendingApproval(null);
          });
        }}
      />
    </div>
  );
}
