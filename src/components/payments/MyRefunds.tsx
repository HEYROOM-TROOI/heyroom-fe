"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Photos } from "@/components/ui/photo-picker";
import { Textarea } from "@/components/ui/textarea";
import {
  BankAccountFields,
  accountHolder,
  isBankAccount,
} from "@/components/payments/BankAccountFields";
import { bankName } from "@/lib/banks";
import {
  getMyRefunds,
  refundKeys,
  transitionRefund,
  type PlatformRefund,
  type RefundAction,
} from "@/lib/api/platform-refunds";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

/** Money HeyRoom owes the signed-in person; takes no space when there is none. */
export function MyRefunds() {
  const list = useQuery({
    queryKey: refundKeys.mine,
    queryFn: getMyRefunds,
    refetchOnMount: "always",
  });
  const rows = list.data?.data ?? [];
  if (!rows.length) return null;
  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <RefundCard key={row.id} row={row} />
      ))}
    </div>
  );
}

function RefundCard({ row }: { row: PlatformRefund }) {
  const t = useTranslations("billing.refunds");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [disputing, setDisputing] = useState(false);
  const [note, setNote] = useState("");
  const [account, setAccount] = useState({
    bin: row.bank_bin ?? "",
    number: row.account_number ?? "",
    name: row.account_name ?? accountHolder(row.legal_name ?? ""),
  });
  const act = useMutation({
    mutationFn: (body: RefundAction) => transitionRefund(row.id, body),
    onSuccess: async (_response, body) => {
      toast.success(
        body.action === "ACCOUNT"
          ? t("accountSaved")
          : body.action === "CONFIRM" && body.received
            ? t("confirmed")
            : t("disputed"),
      );
      setEditing(false);
      setDisputing(false);
      setNote("");
      await queryClient.invalidateQueries({ queryKey: refundKeys.all });
    },
    onError: (error) => toast.apiError(error, t("error")),
  });
  const amount = fmt.vnd(row.amount);

  if (row.status === "DONE") {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        <CheckCircle2 className="size-4 shrink-0" aria-hidden />
        {t("done", { amount, date: fmt.date(row.completed_at ?? row.created_at) })}
      </p>
    );
  }
  return (
    <section className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
          <Undo2 className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-slate-900">{t("title", { amount })}</h2>
          <p className="mt-0.5 text-sm leading-6 text-slate-600">
            {t(`reasons.${row.reason}`)}
          </p>
        </div>
      </div>

      {(row.status === "AWAITING_ACCOUNT" || editing) && (
        <div className="mt-4 space-y-3">
          <p className="text-sm font-medium text-slate-800">{t("accountPrompt")}</p>
          <BankAccountFields value={account} onChange={setAccount} />
          {row.legal_name && (
            <p className="text-sm text-slate-500">
              {t("nameHint", { name: accountHolder(row.legal_name) })}
            </p>
          )}
          <div className="flex justify-end gap-2">
            {editing && (
              <Button variant="outline" onClick={() => setEditing(false)}>
                {t("cancel")}
              </Button>
            )}
            <Button
              loading={act.isPending}
              disabled={!isBankAccount(account)}
              onClick={() =>
                act.mutate({
                  action: "ACCOUNT",
                  bank_bin: account.bin,
                  account_number: account.number,
                  account_name: account.name.trim(),
                })
              }
            >
              {t("saveAccount")}
            </Button>
          </div>
        </div>
      )}

      {row.status === "READY" && !editing && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
          <div>
            <p className="font-medium text-slate-900">
              {bankName(row.bank_bin ?? "")} · {row.account_number} · {row.account_name}
            </p>
            <p className="mt-0.5">
              {row.issue_note
                ? t("checking")
                : t("willTransfer", { date: row.due_at ? fmt.date(row.due_at) : "" })}
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            {t("changeAccount")}
          </Button>
        </div>
      )}

      {row.status === "SENT" && (
        <div className="mt-4 space-y-3">
          <p className="text-sm leading-6 text-slate-700">
            {t("sent", {
              time: row.sent_at ? fmt.dateTime(row.sent_at) : "",
              account: `${bankName(row.bank_bin ?? "")} · ${row.account_number}`,
              reference: row.reference ?? "",
            })}{" "}
            {row.auto_confirm_at && t("autoClose", { date: fmt.date(row.auto_confirm_at) })}
          </p>
          {row.proof_file_id && <Photos ids={[row.proof_file_id]} />}
          {disputing && (
            <Textarea
              rows={2}
              value={note}
              aria-label={t("issuePlaceholder")}
              placeholder={t("issuePlaceholder")}
              onChange={(event) => setNote(event.target.value)}
            />
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="outline"
              loading={disputing && act.isPending}
              disabled={disputing && note.trim().length < 5}
              onClick={() =>
                disputing
                  ? act.mutate({ action: "CONFIRM", received: false, note: note.trim() })
                  : setDisputing(true)
              }
            >
              {disputing ? t("sendIssue") : t("notReceived")}
            </Button>
            {!disputing && (
              <Button
                loading={act.isPending}
                onClick={() => act.mutate({ action: "CONFIRM", received: true })}
              >
                {t("received")}
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
