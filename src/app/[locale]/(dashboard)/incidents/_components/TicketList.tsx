"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, Cpu, MessageCircle, Play, RotateCcw } from "lucide-react";
import { useListTechnicians } from "@/api/endpoints/incident";
import { useListServiceTickets, useUpdateServiceTicket } from "@/api/endpoints/service-ticket";
import type {
  IncidentPriority,
  ServiceTicket,
  ServiceTicketCategory,
  ServiceTicketStatus,
  Technician,
} from "@/api/models";
import {
  FilterTabs,
  PhoneLink,
  PriorityBadge,
  TICKET_VARIANT,
  useRefreshIncidents,
} from "@/components/incidents/incident-ui";
import { DashboardError } from "@/app/[locale]/(dashboard)/dashboard/_components/DashboardUi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Link } from "@/i18n/navigation";
import { useTransition as useConversationTransition } from "@/lib/api/messaging";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";

const PAGE_SIZE = 10;

/** IoT / software tickets: the landlord's own, or HeyRoom's whole queue for admins. */
export function TicketList({ admin }: { admin: boolean }) {
  const t = useTranslations("operations.tickets");
  const [status, setStatus] = useState<ServiceTicketStatus | "ALL">("ALL");
  const [category, setCategory] = useState<ServiceTicketCategory | "">("");
  const [page, setPage] = useState(1);
  const list = useListServiceTickets({
    scope: admin ? "all" : "mine",
    ...(status === "ALL" ? {} : { status }),
    ...(category ? { category } : {}),
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
  const team = useListTechnicians({ team: "HEYROOM" }, { query: { enabled: admin } });
  const data = list.data?.data;
  const rows = data?.rows ?? [];
  const total = data?.count ?? 0;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          tabs={[
            { value: "ALL", label: t("status.ALL") },
            { value: "NEW", label: t("status.NEW"), count: data?.summary.new },
            {
              value: "IN_PROGRESS",
              label: t("status.IN_PROGRESS"),
              count: data?.summary.in_progress,
            },
            { value: "RESOLVED", label: t("status.RESOLVED") },
          ]}
        />
        {admin ? (
          <div className="w-full sm:w-56">
            <Select
              options={[
                { value: "", label: t("allCategories") },
                { value: "IOT_DEVICE", label: t("category.IOT_DEVICE") },
                { value: "BUG", label: t("category.BUG") },
              ]}
              value={category}
              onValueChange={(value) => {
                setCategory(value as ServiceTicketCategory | "");
                setPage(1);
              }}
            />
          </div>
        ) : null}
      </div>
      {list.isError ? (
        <DashboardError onRetry={() => void list.refetch()} />
      ) : list.isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      ) : rows.length === 0 ? (
        <EmptyState
          className="rounded-2xl border border-dashed bg-white"
          icon={<Cpu className="size-7" />}
          title={t("emptyTitle")}
          description={t(admin ? "emptyAdmin" : "emptyOwner")}
        />
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li key={row.id}>
              <Ticket row={row} admin={admin} team={team.data?.data?.rows ?? []} />
            </li>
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
    </>
  );
}

function Ticket({
  row,
  admin,
  team,
}: {
  row: ServiceTicket;
  admin: boolean;
  team: Technician[];
}) {
  const t = useTranslations("operations.tickets");
  const tIncident = useTranslations("operations.incidents");
  const fmt = useFormat();
  const refresh = useRefreshIncidents();
  const update = useUpdateServiceTicket({
    mutation: { onSuccess: refresh, onError: (error) => toast.apiError(error) },
  });
  const transition = useConversationTransition();
  const move = (action: "START" | "RESOLVE" | "REOPEN") =>
    transition.mutate(
      { id: row.id, action },
      { onSuccess: () => void refresh(), onError: (error) => toast.apiError(error) },
    );
  // A technician who has left the team still shows on their old ticket.
  const technicians =
    row.technician_id && !team.some((member) => member.id === row.technician_id)
      ? [{ id: row.technician_id, name: row.technician_name ?? "—" }, ...team]
      : team;
  // Landlords read their own support talks in their personal inbox.
  const chat = `${admin ? "/admin/messages" : "/account/messages"}?c=${row.id}`;

  return (
    <article className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">
            {t(`category.${row.category}`)}
            {row.room_name || row.property_name ? (
              <span className="font-normal text-slate-500">
                {" · "}
                {[row.room_name, row.property_name].filter(Boolean).join(" · ")}
              </span>
            ) : null}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">{fmt.dateTime(row.created_at)}</p>
        </div>
        <span className="flex items-center gap-1.5">
          <PriorityBadge priority={row.priority} />
          <Badge variant={TICKET_VARIANT[row.status]}>{t(`status.${row.status}`)}</Badge>
        </span>
      </div>
      {row.description ? (
        <p className="mt-3 line-clamp-4 text-sm leading-6 break-words whitespace-pre-line text-slate-700">
          {row.description}
        </p>
      ) : null}
      {admin ? (
        <p className="mt-3 text-sm text-slate-600">
          {t("owner")}:{" "}
          <strong className="font-medium text-slate-800">{row.owner_name}</strong>{" "}
          {row.owner_phone ? <PhoneLink phone={row.owner_phone} /> : null}
        </p>
      ) : row.technician_name ? (
        <p className="mt-3 text-sm text-slate-600">
          {t("technician")}:{" "}
          <strong className="font-medium text-slate-800">{row.technician_name}</strong>{" "}
          {row.technician_phone ? <PhoneLink phone={row.technician_phone} /> : null}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap items-end gap-3 border-t pt-4">
        {admin && row.status !== "RESOLVED" ? (
          <>
            <div className="w-full sm:w-56">
              <Select
                id={`technician-${row.id}`}
                label={t("technician")}
                options={[
                  { value: "", label: t("unassigned") },
                  ...technicians.map((member) => ({ value: member.id, label: member.name })),
                ]}
                value={row.technician_id ?? ""}
                disabled={update.isPending}
                onValueChange={(value) =>
                  update.mutate({ id: row.id, data: { technician_id: value || null } })
                }
              />
            </div>
            <div className="w-full sm:w-40">
              <Select
                id={`priority-${row.id}`}
                label={t("priority")}
                options={(["URGENT", "HIGH", "MEDIUM", "LOW"] as const).map((value) => ({
                  value,
                  label: tIncident(`priority.${value}`),
                }))}
                value={row.priority}
                disabled={update.isPending}
                onValueChange={(value) =>
                  update.mutate({ id: row.id, data: { priority: value as IncidentPriority } })
                }
              />
            </div>
          </>
        ) : null}
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <Button asChild variant="outline">
            <Link href={chat}>
              <MessageCircle aria-hidden /> {t("openChat")}
            </Link>
          </Button>
          {admin && row.status === "NEW" ? (
            <Button
              leftIcon={<Play />}
              loading={transition.isPending}
              onClick={() => move("START")}
            >
              {t("start")}
            </Button>
          ) : null}
          {admin && row.status === "IN_PROGRESS" ? (
            <Button
              leftIcon={<CheckCircle2 />}
              loading={transition.isPending}
              onClick={() => move("RESOLVE")}
            >
              {t("resolve")}
            </Button>
          ) : null}
          {admin && row.status === "RESOLVED" ? (
            <Button
              variant="outline"
              leftIcon={<RotateCcw />}
              loading={transition.isPending}
              onClick={() => move("REOPEN")}
            >
              {t("reopen")}
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
