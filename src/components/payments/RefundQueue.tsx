"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Copy, MessageCircle, Undo2 } from "lucide-react";
import { QrFrame } from "@/components/payments/QrFrame";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PhotoPicker, Photos } from "@/components/ui/photo-picker";
import { AdminNewMessageDialog } from "@/components/messaging/AdminNewMessageDialog";
import { useRouter } from "@/i18n/navigation";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { bankName } from "@/lib/banks";
import {
  listRefunds,
  refundKeys,
  transitionRefund,
  type PlatformRefundAdmin,
  type RefundStatus,
} from "@/lib/api/platform-refunds";
import { useFormat } from "@/lib/i18n/use-format";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/utils/toast";

const VARIANT: Record<RefundStatus, "warning" | "danger" | "info" | "success"> = {
  READY: "danger",
  AWAITING_ACCOUNT: "warning",
  SENT: "info",
  DONE: "success",
};

/** Admin: every amount HeyRoom owes back, the ones ready to transfer first. */
export function RefundQueue() {
  const t = useTranslations("billing.refunds");
  const fmt = useFormat();
  const router = useRouter();
  const [finished, setFinished] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [chatting, setChatting] = useState<PlatformRefundAdmin | null>(null);
  const list = useQuery({
    queryKey: [...refundKeys.all, finished ? "DONE" : "OPEN"],
    queryFn: () => listRefunds(finished ? "DONE" : undefined),
    refetchInterval: 30_000,
  });
  const rows = list.data?.data?.rows ?? [];
  const summary = list.data?.data?.summary;
  const open = rows.find((row) => row.id === openId) ?? null;

  return (
    <section className="rounded-2xl border bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Undo2 className="size-4 text-slate-500" aria-hidden />
            {t("queueTitle")}
          </h2>
          {summary && summary.ready + summary.awaiting_account > 0 && (
            <p className="mt-0.5 text-sm text-slate-600">
              {t("queueSummary", {
                ready: summary.ready,
                waiting: summary.awaiting_account,
                amount: fmt.vnd(summary.owed_amount),
              })}
            </p>
          )}
        </div>
        <div className="flex gap-2" role="tablist">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              role="tab"
              aria-selected={finished === value}
              onClick={() => setFinished(value)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm font-medium",
                finished === value
                  ? "bg-[#123b70] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200",
              )}
            >
              {value ? t("tabDone") : t("tabOpen")}
            </button>
          ))}
        </div>
      </div>
      {list.isLoading ? (
        <div className="h-16 animate-pulse bg-slate-50" />
      ) : rows.length === 0 ? (
        <p className="px-5 py-6 text-sm text-slate-500">
          {finished ? t("emptyDone") : t("emptyOpen")}
        </p>
      ) : (
        <ul className="divide-y">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
              <div className="min-w-0 flex-1 basis-64">
                <p className="font-medium text-slate-900">
                  {row.payee.name || row.payee.email}
                </p>
                <p className="text-sm text-slate-500">
                  {[row.payee.email, row.payee.phone].filter(Boolean).join(" · ")}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {t(`adminReasons.${row.reason}`)}
                  {row.payment_code ? ` · ${row.payment_code}` : ""}
                </p>
                {row.issue_note && (
                  <p className="mt-1 text-sm font-medium text-rose-700">
                    {t("issue", { note: row.issue_note })}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-slate-900">{fmt.vnd(row.amount)}</p>
                <Badge variant={VARIANT[row.status]}>{t(`statuses.${row.status}`)}</Badge>
                {row.status === "READY" && row.due_at && (
                  <p
                    className={cn(
                      "mt-1 text-xs",
                      row.overdue ? "font-semibold text-rose-700" : "text-slate-500",
                    )}
                  >
                    {row.overdue
                      ? t("overdue", { date: fmt.date(row.due_at) })
                      : t("due", { date: fmt.date(row.due_at) })}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<MessageCircle className="size-4" />}
                  onClick={() => setChatting(row)}
                >
                  {t("chat")}
                </Button>
                {row.status !== "AWAITING_ACCOUNT" && (
                  <Button
                    size="sm"
                    variant={row.status === "READY" ? "primary" : "outline"}
                    onClick={() => setOpenId(row.id)}
                  >
                    {row.status === "READY" ? t("transfer") : t("view")}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {open && <TransferDialog key={open.id} row={open} onClose={() => setOpenId(null)} />}
      {chatting && (
        <AdminNewMessageDialog
          open
          onOpenChange={(value) => !value && setChatting(null)}
          initialTarget={{
            id: chatting.payee.id,
            email: chatting.payee.email,
            first_name: chatting.payee.name ?? "",
            last_name: "",
          }}
          onOpened={(id) => router.push(workspaceHref("admin", `/messages?c=${id}`))}
        />
      )}
    </section>
  );
}

function TransferDialog({ row, onClose }: { row: PlatformRefundAdmin; onClose: () => void }) {
  const t = useTranslations("billing.refunds");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [reference, setReference] = useState("");
  const [proof, setProof] = useState<string[]>([]);
  const [nameChecked, setNameChecked] = useState(false);
  const send = useMutation({
    mutationFn: () =>
      transitionRefund(row.id, {
        action: "SENT",
        reference: reference.trim(),
        proof_file_id: proof[0] ?? null,
        ...(row.name_matches ? {} : { confirm_name_mismatch: nameChecked }),
      }),
    onSuccess: async () => {
      toast.success(t("transferSaved"));
      await queryClient.invalidateQueries({ queryKey: refundKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["/api/v1/platform-payments"] });
      onClose();
    },
    onError: (error) => toast.apiError(error, t("error")),
  });
  const transfer = row.transfer;
  const lines: Array<[string, string]> = [
    [t("bank"), bankName(row.bank_bin ?? "")],
    [t("accountNumber"), row.account_number ?? ""],
    [t("accountName"), row.account_name ?? ""],
    ...(transfer ? ([[t("content"), transfer.content]] as Array<[string, string]>) : []),
    ...(row.reference ? ([[t("reference"), row.reference]] as Array<[string, string]>) : []),
  ];
  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {t("transferTitle", {
              amount: fmt.vnd(row.amount),
              name: row.payee.name || row.payee.email,
            })}
          </DialogTitle>
          <DialogDescription>
            {row.status === "READY" ? t("transferBody") : t(`statuses.${row.status}`)}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-4">
          <div className={cn("grid gap-5", transfer && "sm:grid-cols-[300px_1fr]")}>
            {transfer && (
              <QrFrame
                src={`https://img.vietqr.io/image/${encodeURIComponent(transfer.bank_bin)}-${encodeURIComponent(transfer.account_number)}-compact2.png?${new URLSearchParams({ amount: String(transfer.amount), addInfo: transfer.content, accountName: transfer.account_name })}`}
                alt={t("qrAlt")}
                fileName={`VietQR-${transfer.content}`}
                headline={fmt.vnd(transfer.amount)}
                lines={[
                  transfer.account_name,
                  `${bankName(transfer.bank_bin)} · ${transfer.account_number}`,
                ]}
                className="self-start"
              />
            )}
            <dl className="space-y-2.5 text-sm">
              {lines.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="flex items-center gap-2 font-semibold text-slate-900">
                    <span className="break-all">{value}</span>
                    {row.status === "READY" && (
                      <button
                        type="button"
                        aria-label={t("copy", { label })}
                        className="text-slate-400 hover:text-[#123b70]"
                        onClick={() =>
                          void navigator.clipboard
                            .writeText(value)
                            .then(() => toast.success(t("copied")))
                        }
                      >
                        <Copy className="size-3.5" />
                      </button>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {row.proof_file_id && <Photos ids={[row.proof_file_id]} />}
          {row.status === "READY" && (
            <>
              {!row.name_matches && (
                <label className="flex items-start gap-3 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">
                  <input
                    type="checkbox"
                    className="mt-1 size-4"
                    checked={nameChecked}
                    onChange={(event) => setNameChecked(event.target.checked)}
                  />
                  <span>
                    <AlertTriangle className="mr-1 inline size-4" aria-hidden />
                    {t("nameMismatch", { name: row.legal_name ?? "—" })}
                  </span>
                </label>
              )}
              <Input
                label={t("referenceInput")}
                value={reference}
                onChange={(event) => setReference(event.target.value)}
              />
              <PhotoPicker value={proof} onChange={setProof} label={t("proof")} max={1} />
              <DialogFooter>
                <Button variant="outline" onClick={onClose}>
                  {t("cancel")}
                </Button>
                <Button
                  loading={send.isPending}
                  disabled={reference.trim().length < 3 || (!row.name_matches && !nameChecked)}
                  onClick={() => send.mutate()}
                >
                  {t("markSent")}
                </Button>
              </DialogFooter>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
