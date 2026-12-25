"use client";

import { useQueryClient } from "@tanstack/react-query";
import { BellRing } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  getListPaymentRemindersQueryKey,
  useSendPaymentReminder,
} from "@/api/endpoints/payment-reminder";
import type { PaymentReminder } from "@/api/models";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

/** What the landlord can do about one unpaid bill: remind, confirm a reported transfer, or call. */
export function ReminderAction({ row, hours }: { row: PaymentReminder; hours: number }) {
  const t = useTranslations("billing.reminders");
  const fmt = useFormat();
  const queryClient = useQueryClient();
  const send = useSendPaymentReminder({
    mutation: {
      onSuccess: () => toast.success(t("sentToast", { name: row.resident_name })),
      onError: (error) => toast.apiError(error),
      // Also after a refusal (paid or reminded meanwhile): show the current state.
      onSettled: () =>
        queryClient.invalidateQueries({ queryKey: getListPaymentRemindersQueryKey() }),
    },
  });

  if (row.state === "REPORTED")
    return (
      <Button asChild variant="outline" data-rumi="unpaid-confirm">
        <Link href={workspaceHref("owner", `/bills/${row.bill_id}`)}>
          {t("confirmPayment")}
        </Link>
      </Button>
    );
  if (!row.has_account) return <p className="text-xs text-slate-500">{t("noAccount")}</p>;
  return (
    <>
      <Button
        leftIcon={<BellRing />}
        data-rumi={row.can_remind ? "unpaid-remind" : undefined}
        disabled={!row.can_remind}
        loading={send.isPending}
        onClick={() => send.mutate({ id: row.bill_id })}
      >
        {t("remindNow")}
      </Button>
      {row.next_manual_at ? (
        <p className="text-xs text-slate-500">
          {t("nextManual", { hours, time: fmt.dateTime(row.next_manual_at) })}
        </p>
      ) : null}
    </>
  );
}
