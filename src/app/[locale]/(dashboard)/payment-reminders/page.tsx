"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AlarmClock } from "lucide-react";
import { useListPaymentReminders } from "@/api/endpoints/payment-reminder";
import type { PaymentReminder, PaymentReminderState } from "@/api/models";
import { FilterTabs, PhoneLink } from "@/components/incidents/incident-ui";
import { DashboardError } from "@/app/[locale]/(dashboard)/dashboard/_components/DashboardUi";
import { ReminderAction } from "@/components/payments/ReminderAction";
import { PageHeader } from "@/components/layout/page-header";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Link } from "@/i18n/navigation";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { useFormat } from "@/lib/i18n/use-format";
import type { UserRole } from "@/lib/types";

const PAGE_SIZE = 20;
const STATE_VARIANT: Record<PaymentReminderState, BadgeVariant> = {
  REPORTED: "info",
  OVERDUE: "danger",
  DUE_TODAY: "warning",
  UPCOMING: "default",
};

/** Unpaid bills; HeyRoom reminds on its own schedule, the landlord may add one reminder by hand. */
export default function PaymentRemindersPage() {
  const t = useTranslations("billing.reminders");
  const fmt = useFormat();
  const role = useWorkspaceRole();
  const [filter, setFilter] = useState<"ALL" | "OVERDUE">("ALL");
  const [page, setPage] = useState(1);
  const list = useListPaymentReminders({
    ...(filter === "OVERDUE" ? { overdue: "true" } : {}),
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
  const data = list.data?.data;
  const rows = data?.rows ?? [];
  const total = data?.count ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      {data ? (
        <dl data-rumi="unpaid-total" className="grid gap-4 sm:grid-cols-2">
          <Total
            label={t("unpaid", { count: data.summary.count })}
            value={fmt.vnd(data.summary.total)}
          />
          <Total
            label={t("overdue", { count: data.summary.overdue_count })}
            value={fmt.vnd(data.summary.overdue_total)}
            alert={data.summary.overdue_count > 0}
          />
        </dl>
      ) : null}
      <FilterTabs
        value={filter}
        onChange={(value) => {
          setFilter(value);
          setPage(1);
        }}
        tabs={[
          { value: "ALL", label: t("filterAll"), count: data?.summary.count },
          { value: "OVERDUE", label: t("filterOverdue"), count: data?.summary.overdue_count },
        ]}
      />
      {list.isError ? (
        <DashboardError onRetry={() => void list.refetch()} />
      ) : list.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : rows.length === 0 ? (
        <EmptyState
          className="rounded-2xl border border-dashed bg-white"
          icon={<AlarmClock className="size-7" />}
          title={t("emptyTitle")}
          description={t("empty")}
        />
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-white">
          {rows.map((row) => (
            <ReminderRow
              key={row.bill_id}
              row={row}
              role={role}
              hours={data!.manual_interval_hours}
            />
          ))}
        </ul>
      )}
      {total > PAGE_SIZE ? (
        <Pagination
          meta={{
            page,
            pageSize: PAGE_SIZE,
            total,
            totalPages: Math.ceil(total / PAGE_SIZE),
          }}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
}

function Total({
  label,
  value,
  alert = false,
}: {
  label: string;
  value: string;
  alert?: boolean;
}) {
  return (
    <div className="rounded-2xl border bg-white p-5">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd
        className={`mt-1 text-2xl font-semibold ${alert ? "text-rose-700" : "text-slate-900"}`}
      >
        {value}
      </dd>
    </div>
  );
}

function ReminderRow({
  row,
  role,
  hours,
}: {
  row: PaymentReminder;
  role: UserRole;
  hours: number;
}) {
  const t = useTranslations("billing.reminders");
  const fmt = useFormat();
  const bill = workspaceHref(role, `/bills/${row.bill_id}`);

  return (
    <li
      data-rumi="unpaid-room"
      className="grid items-center gap-x-6 gap-y-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_14rem_13rem]"
    >
      <div className="min-w-0">
        <p className="font-semibold text-slate-900">
          {row.room_name}
          <span className="font-normal text-slate-500"> · {row.property_name}</span>
        </p>
        <p className="mt-0.5 text-sm text-slate-600">
          {row.resident_name}
          {row.resident_phone ? (
            <>
              {" · "}
              <PhoneLink phone={row.resident_phone} />
            </>
          ) : null}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {row.last_reminder_at
            ? t("lastReminder", {
                count: row.reminders_sent,
                time: fmt.dateTime(row.last_reminder_at),
              })
            : t("neverReminded")}
        </p>
      </div>
      <div>
        <Link href={bill} className="font-semibold text-slate-900 hover:underline">
          {fmt.vnd(row.remaining_amount)}
        </Link>
        <p className="mt-0.5 text-xs text-slate-500">
          {t("due", { date: fmt.date(row.due_date) })}
        </p>
        <Badge variant={STATE_VARIANT[row.state]} className="mt-1.5">
          {row.state === "OVERDUE"
            ? t("state.OVERDUE", { days: row.days_overdue })
            : t(`state.${row.state}`)}
        </Badge>
      </div>
      <div className="flex flex-col items-start gap-1 md:items-end md:text-right">
        {role === "owner" ? <ReminderAction row={row} hours={hours} /> : null}
      </div>
    </li>
  );
}
