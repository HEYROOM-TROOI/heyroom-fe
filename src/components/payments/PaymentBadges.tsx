"use client";

import { useTranslations } from "next-intl";
import { BadgeCheck, Banknote, Bot, Landmark, ShieldAlert, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  tenantAckOverdue,
  type PaymentSource,
  type PaymentStatus,
  type TenantAckStatus,
} from "@/lib/api/billing";

const pill =
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap";

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const t = useTranslations("billing.ledger");
  return (
    <span
      className={cn(
        pill,
        status === "CONFIRMED" && "bg-emerald-50 text-emerald-700",
        status === "PENDING" && "bg-amber-50 text-amber-800",
        (status === "FAILED" || status === "REFUNDED") && "bg-rose-50 text-rose-700",
        status === "PARTIAL" && "bg-sky-50 text-sky-700",
      )}
    >
      {t(`status.${status}`)}
    </span>
  );
}

/** Who confirmed the money: tenant report checked by the owner, owner record, or SePay auto-match. */
export function PaymentSourceBadge({
  source,
  provider,
}: {
  source: PaymentSource;
  provider?: string | null;
}) {
  const t = useTranslations("billing.ledger");
  const auto = source === "SEPAY" || provider === "SEPAY";
  const Icon = auto ? Bot : source === "OWNER_RECORD" ? UserRound : Landmark;
  return (
    <span
      className={cn(
        pill,
        auto ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-700",
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {t(auto ? "source.SEPAY" : `source.${source}`)}
    </span>
  );
}

export function MethodLabel({ method }: { method: string }) {
  const t = useTranslations("billing.ledger");
  const Icon = method === "CASH" ? Banknote : Landmark;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-slate-700">
      <Icon className="size-4 text-slate-400" aria-hidden />
      {t(`method.${method}`)}
    </span>
  );
}

/** Tenant side of an owner-recorded payment. */
export function TenantAckBadge({
  status,
  confirmedAt,
}: {
  status: TenantAckStatus | null;
  confirmedAt: string | null;
}) {
  const t = useTranslations("billing.ledger");
  if (!status) return null;
  const overdue = tenantAckOverdue({ tenant_ack_status: status, confirmed_at: confirmedAt });
  return (
    <span
      className={cn(
        pill,
        status === "ACKNOWLEDGED" && "bg-emerald-50 text-emerald-700",
        status === "DISPUTED" && "bg-rose-50 text-rose-700",
        status === "PENDING" &&
          (overdue ? "bg-orange-50 text-orange-700" : "bg-slate-100 text-slate-600"),
      )}
    >
      {status === "ACKNOWLEDGED" ? (
        <BadgeCheck className="size-3.5" aria-hidden />
      ) : status === "DISPUTED" ? (
        <ShieldAlert className="size-3.5" aria-hidden />
      ) : null}
      {status === "PENDING"
        ? t(overdue ? "ack.UNANSWERED" : "ack.PENDING")
        : t(`ack.${status}`)}
    </span>
  );
}
