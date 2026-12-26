"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Check,
  FileSignature,
  MessageCircle,
  PencilLine,
  RefreshCw,
  X,
} from "lucide-react";
import { DataTablePage } from "@/components/layout/data-table-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ContractDocumentSheet } from "@/components/contracts/ContractDocumentSheet";
import { SignatureCapture } from "@/components/contracts/SignatureCapture";
import { AdminNewMessageDialog } from "@/components/messaging/AdminNewMessageDialog";
import { useRouter } from "@/i18n/navigation";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { cn, personName } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";
import { useFormat } from "@/lib/i18n/use-format";
import {
  getServiceAgreement,
  listOwnerApplications,
  reviewOwnerApplication,
  type OwnerApplicationAdminRow,
  type OwnerApplicationStatus,
} from "@/lib/api/owner-applications";

const TABS = ["PENDING", "NEEDS_CHANGES", "DRAFT", "APPROVED", "REJECTED"] as const;
const STATUS_VARIANT: Record<
  OwnerApplicationStatus,
  "warning" | "success" | "danger" | "default" | "info"
> = {
  DRAFT: "default",
  NEEDS_CHANGES: "info",
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  WITHDRAWN: "default",
};

/** Admin queue: legal profile, plan, payment and the signed agreement side by side; approve = countersign. */
export default function OwnerApplicationsPage() {
  const t = useTranslations("dashboard.ownerApplications");
  const fmt = useFormat();
  const [status, setStatus] = useState<OwnerApplicationStatus>("PENDING");
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useQuery({
    queryKey: ["/api/v1/owner-applications", status],
    queryFn: () => listOwnerApplications({ page: 1, pageSize: 100, status }),
    refetchInterval: status === "PENDING" ? 30_000 : false,
  });
  const rows = list.data?.data?.rows ?? [];
  const open = rows.find((row) => row.id === openId) ?? null;

  return (
    <DataTablePage
      title={t("title")}
      description={t("description")}
      icon={<Building2 className="size-4" />}
      actions={
        <Button
          variant="outline"
          onClick={() => void list.refetch()}
          disabled={list.isFetching}
        >
          <RefreshCw className="mr-2 size-4" />
          {t("refresh")}
        </Button>
      }
      filters={
        <div className="flex flex-wrap gap-2" role="tablist">
          {TABS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={status === key}
              onClick={() => setStatus(key)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                status === key
                  ? "bg-[#123b70] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200",
              )}
            >
              {t(`statuses.${key}`)}
            </button>
          ))}
        </div>
      }
      isLoading={list.isLoading}
      hasError={list.isError}
      isEmpty={!list.isLoading && rows.length === 0}
      emptyTitle={t("emptyTitle")}
      emptyDescription={t("emptyDescription")}
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("colApplicant")}</TableHead>
              <TableHead>{t("colLegal")}</TableHead>
              <TableHead>{t("colPlan")}</TableHead>
              <TableHead>{t("colAgreement")}</TableHead>
              <TableHead>{t("colPayment")}</TableHead>
              <TableHead>{t("colStatus")}</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={row.id}
                className="cursor-pointer hover:bg-slate-50"
                onClick={() => setOpenId(row.id)}
              >
                <TableCell>
                  <p className="font-medium text-slate-900">
                    {personName(row.applicant) ||
                      row.applicant?.email ||
                      t("fallbackApplicantName")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {row.applicant?.email} · {row.contact_phone}
                  </p>
                  <p className="text-xs text-slate-400">
                    {fmt.dateTime(row.submitted_at ?? row.created_at)}
                  </p>
                </TableCell>
                <TableCell>
                  <p className="text-sm text-slate-800">{row.legal_name ?? "—"}</p>
                  <p className="font-mono text-xs text-slate-500">
                    {row.legal_id_number ?? ""}
                  </p>
                  {!row.legal_complete && <Badge variant="warning">{t("legalMissing")}</Badge>}
                </TableCell>
                <TableCell>
                  <p className="text-sm font-medium text-slate-800">{row.plan_name ?? "—"}</p>
                  <p className="text-xs text-slate-500">
                    {row.plan_room_limit ? t("rooms", { count: row.plan_room_limit }) : ""}
                    {row.period_months
                      ? ` · ${t("months", { count: row.period_months })}`
                      : ""}
                  </p>
                </TableCell>
                <TableCell>
                  {row.agreement ? (
                    <>
                      <p className="font-mono text-xs text-slate-700">
                        {row.agreement.agreement_number}
                      </p>
                      <p className="text-xs text-slate-500">
                        {t(`agreementStatus.${row.agreement.status}`)}
                      </p>
                    </>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>
                  {Number(row.amount ?? 0) === 0 ? (
                    <span className="text-sm text-slate-500">{t("free")}</span>
                  ) : row.payment ? (
                    <>
                      <p className="text-sm font-medium text-slate-800">
                        {fmt.vnd(Number(row.payment.amount))}
                      </p>
                      <p className="text-xs text-slate-500">
                        {t(`paymentStatus.${row.payment.status}`)}
                        {row.payment.receipt_number ? ` · ${row.payment.receipt_number}` : ""}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-slate-800">
                        {fmt.vnd(Number(row.amount))}
                      </p>
                      <p className="text-xs text-slate-500">{t("payAfterApproval")}</p>
                    </>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[row.status]}>
                    {t(`statuses.${row.status}`)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant={row.status === "PENDING" ? "primary" : "outline"}>
                    {row.status === "PENDING" ? t("review") : t("view")}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {open && <ReviewDialog row={open} onClose={() => setOpenId(null)} />}
    </DataTablePage>
  );
}

function ReviewDialog({
  row,
  onClose,
}: {
  row: OwnerApplicationAdminRow;
  onClose: () => void;
}) {
  const t = useTranslations("dashboard.ownerApplications");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");
  const [signing, setSigning] = useState(false);
  const [chatting, setChatting] = useState(false);
  const router = useRouter();
  const doc = useQuery({
    queryKey: ["/api/v1/owner-applications", row.id, "agreement"],
    queryFn: () => getServiceAgreement(row.id),
    enabled: Boolean(row.agreement),
  });
  const document = doc.data?.data;
  const review = useMutation({
    mutationFn: (input: {
      decision: "APPROVED" | "CHANGES_REQUESTED" | "REJECTED";
      signature?: string;
    }) =>
      reviewOwnerApplication(row.id, {
        decision: input.decision,
        review_note: note.trim() || null,
        ...(input.decision === "APPROVED"
          ? { document_sha256: document?.document_sha256 }
          : {}),
        ...(input.signature ? { signature_image: input.signature } : {}),
      }),
    onSuccess: async (_response, input) => {
      toast.success(
        input.decision === "REJECTED"
          ? t("rejectSuccess")
          : input.decision === "CHANGES_REQUESTED"
            ? t("changesSuccess")
            : Number(row.amount ?? 0) > 0 && row.payment?.status !== "PAID"
              ? t("approvePaySuccess")
              : t("approveSuccess"),
      );
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/owner-applications"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      onClose();
    },
    onError: (error) => toast.apiError(error, t("reviewError")),
  });
  const pending = row.status === "PENDING";
  const sendBack = (decision: "CHANGES_REQUESTED" | "REJECTED") =>
    note.trim() ? review.mutate({ decision }) : toast.error(t("rejectRequiresNote"));
  const facts: Array<[string, string]> = [
    [
      t("detail.applicant"),
      `${personName(row.applicant) || "—"} · ${row.applicant?.email ?? ""}`,
    ],
    [t("detail.phone"), row.contact_phone],
    [t("detail.legal"), `${row.legal_name ?? "—"} · ${row.legal_id_number ?? ""}`],
    [
      t("detail.area"),
      [
        row.city,
        row.property_count ? t("expectedProperties", { count: row.property_count }) : null,
      ]
        .filter(Boolean)
        .join(" · ") || "—",
    ],
    [
      t("detail.plan"),
      `${row.plan_name ?? "—"}${row.plan_room_limit ? ` · ${t("rooms", { count: row.plan_room_limit })}` : ""}${row.period_months ? ` · ${t("months", { count: row.period_months })}` : ""}`,
    ],
    [
      t("detail.payment"),
      Number(row.amount ?? 0) === 0
        ? t("free")
        : row.payment
          ? `${fmt.vnd(Number(row.payment.amount))} · ${t(`paymentStatus.${row.payment.status}`)}${row.payment.paid_at ? ` · ${fmt.dateTime(row.payment.paid_at)}` : ""}${row.payment.receipt_number ? ` · ${row.payment.receipt_number}` : ""}`
          : `${fmt.vnd(Number(row.amount))} · ${t("payAfterApproval")}`,
    ],
    [t("detail.message"), row.message ?? "—"],
  ];
  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-6xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("detail.title")}</DialogTitle>
          <DialogDescription>{t("detail.subtitle")}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="space-y-4">
            <dl className="space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="break-words text-slate-800">{value}</dd>
                </div>
              ))}
            </dl>
            {pending && (
              <div className="space-y-3 rounded-2xl border p-4">
                <Textarea
                  rows={3}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder={t("notePlaceholder")}
                />
                <div className="grid gap-2">
                  <Button
                    leftIcon={<Check className="size-4" />}
                    disabled={!document || review.isPending}
                    onClick={() => setSigning(true)}
                  >
                    {t("approve")}
                  </Button>
                  <Button
                    variant="outline"
                    leftIcon={<PencilLine className="size-4" />}
                    disabled={review.isPending}
                    onClick={() => sendBack("CHANGES_REQUESTED")}
                  >
                    {t("requestChanges")}
                  </Button>
                  <Button
                    variant="ghost"
                    className="text-rose-700 hover:bg-rose-50"
                    leftIcon={<X className="size-4" />}
                    disabled={review.isPending}
                    onClick={() => sendBack("REJECTED")}
                  >
                    {t("reject")}
                  </Button>
                </div>
                <p className="text-xs leading-5 text-slate-500">{t("approveHint")}</p>
              </div>
            )}
            {row.review_note && (
              <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                {row.changes_requested_at && !row.reviewed_at && (
                  <p className="text-xs text-slate-500">
                    {t("changesAsked", { time: fmt.dateTime(row.changes_requested_at) })}
                  </p>
                )}
                {row.review_note}
              </div>
            )}
            <Button
              variant="outline"
              className="w-full"
              leftIcon={<MessageCircle className="size-4" />}
              onClick={() => setChatting(true)}
            >
              {t("chat")}
            </Button>
          </aside>
          <div className="max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200">
            {document ? (
              <ContractDocumentSheet
                hideToolbar
                title={document.title}
                contractNumber={document.agreement_number}
                placeAndDate={document.place_and_date}
                content={document.content}
                signatures={{
                  left: document.signatures.left,
                  right: document.signatures.right,
                  leftName: document.signatures.left_name,
                  rightName: document.signatures.right_name,
                  leftImage: document.signatures.left_image,
                  rightImage: document.signatures.right_image,
                  leftSignedAt: document.signatures.left_signed_at,
                  rightSignedAt: document.signatures.right_signed_at,
                }}
                documentSha256={document.owner_signed_at ? document.document_sha256 : null}
              />
            ) : (
              <p className="p-10 text-center text-sm text-slate-500">
                {row.agreement ? t("loadingAgreement") : t("noAgreement")}
              </p>
            )}
          </div>
        </div>
        {chatting && row.applicant && (
          <AdminNewMessageDialog
            open
            onOpenChange={setChatting}
            initialTarget={{
              id: row.user_id,
              email: row.applicant.email,
              first_name: row.applicant.first_name ?? "",
              last_name: row.applicant.last_name ?? "",
            }}
            onOpened={(id) => router.push(workspaceHref("admin", `/messages?c=${id}`))}
          />
        )}
        <Dialog open={signing} onOpenChange={setSigning}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileSignature className="size-5" aria-hidden /> {t("countersignTitle")}
              </DialogTitle>
              <DialogDescription>{t("countersignBody")}</DialogDescription>
            </DialogHeader>
            <SignatureCapture
              returnTo="/admin/owner-applications"
              confirmLabel={t("countersignConfirm")}
              pending={review.isPending}
              onConfirm={(image) =>
                review.mutate({ decision: "APPROVED", ...(image ? { signature: image } : {}) })
              }
            />
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}
