"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, CheckCircle2, Hammer, Phone, RotateCcw, XCircle } from "lucide-react";
import { useCloseIncident, useGetIncident, useStartIncident } from "@/api/endpoints/incident";
import type { IncidentAction, IncidentDetail } from "@/api/models";
import {
  IncidentBadges,
  PhoneLink,
  useRefreshIncidents,
} from "@/components/incidents/incident-ui";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Photos } from "@/components/ui/photo-picker";
import { Link } from "@/i18n/navigation";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { useFormat } from "@/lib/i18n/use-format";
import { toast } from "@/lib/utils/toast";
import { ActionDialog, type DialogAction } from "../_components/ActionDialog";

export default function IncidentDetailPage() {
  const t = useTranslations("operations.incidents");
  const { id } = useParams<{ id: string }>();
  const role = useWorkspaceRole();
  const query = useGetIncident(id);
  const row = query.data?.data;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <Link
        href={workspaceHref(role, "/incidents")}
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="size-4" aria-hidden /> {t("back")}
      </Link>
      {row ? (
        <Detail row={row} />
      ) : query.isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      ) : (
        <EmptyState
          className="rounded-2xl border bg-white"
          title={t("notFound")}
          description={t("notFoundHint")}
        />
      )}
    </div>
  );
}

function Detail({ row }: { row: IncidentDetail }) {
  const t = useTranslations("operations.incidents");
  const fmt = useFormat();
  const photos = (after: boolean) =>
    row.files.filter((file) => (file.file_role === "AFTER") === after).map((f) => f.file_id);

  return (
    <>
      <section className="rounded-2xl border bg-white p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">{row.code}</p>
            <h1 className="mt-0.5 text-xl font-semibold break-words text-slate-900">
              {row.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {row.room_name} · {row.property_name}
              {row.type_name ? ` · ${row.type_name}` : ""}
            </p>
          </div>
          <IncidentBadges status={row.status} priority={row.priority} />
        </div>
        {row.description ? (
          <p className="mt-4 text-sm leading-6 break-words whitespace-pre-line text-slate-700">
            {row.description}
          </p>
        ) : null}
        <Photos ids={photos(false)} />
        <dl className="mt-5 grid gap-4 border-t pt-4 text-sm sm:grid-cols-2">
          <Fact label={t("reportedAt")}>{fmt.dateTime(row.created_at)}</Fact>
          {row.viewer !== "tenant" && row.origin === "TENANT" ? (
            <Fact label={t("reporter")}>
              {row.reporter_name ?? t("formerTenant")}
              {row.reporter_phone ? (
                <span className="block">
                  <PhoneLink phone={row.reporter_phone} />
                </span>
              ) : null}
            </Fact>
          ) : null}
          {row.technician_name ? (
            <Fact label={t("repairerLabel")}>
              {row.technician_name}
              {row.technician_phone ? (
                <span className="block">
                  <PhoneLink phone={row.technician_phone} />
                </span>
              ) : null}
            </Fact>
          ) : null}
          {row.scheduled_at ? (
            <Fact label={t("scheduledAt")}>{fmt.dateTime(row.scheduled_at)}</Fact>
          ) : null}
          {row.actual_cost != null ? (
            <Fact label={t("cost")}>{fmt.vnd(row.actual_cost)}</Fact>
          ) : null}
        </dl>
        {photos(true).length ? (
          <div className="mt-4">
            <p className="text-xs text-slate-500">{t("photosAfter")}</p>
            <Photos ids={photos(true)} />
          </div>
        ) : null}
      </section>
      <Actions row={row} />
      <section className="rounded-2xl border bg-white p-5 md:p-6">
        <h2 className="font-semibold text-slate-900">{t("timeline")}</h2>
        <ol className="mt-4 space-y-4 border-l border-slate-200 pl-5">
          {row.events.map((event) => (
            <li key={event.id} className="relative text-sm">
              <span
                aria-hidden
                className="absolute top-1.5 -left-[25px] size-2.5 rounded-full border-2 border-white bg-[#123b70]"
              />
              <p className="font-medium text-slate-800">
                {t(`event.${event.action}`)}
                <span className="font-normal text-slate-500">
                  {event.actor_side === "SYSTEM" ? "" : ` · ${t(`side.${event.actor_side}`)}`}
                </span>
              </p>
              {event.note ? (
                <p className="mt-0.5 break-words whitespace-pre-line text-slate-600">
                  {event.note}
                </p>
              ) : null}
              <p className="mt-0.5 text-xs text-slate-500">{fmt.dateTime(event.created_at)}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-slate-800">{children}</dd>
    </div>
  );
}

/** What this viewer may do next; the server decides (`actions`), nothing here is mandatory in order. */
function Actions({ row }: { row: IncidentDetail }) {
  const t = useTranslations("operations.incidents");
  const refresh = useRefreshIncidents();
  const [dialog, setDialog] = useState<DialogAction | null>(null);
  const options = {
    mutation: {
      onSuccess: () => refresh().then(() => toast.success(t("updatedToast"))),
      onError: (error: unknown) => toast.apiError(error),
    },
  };
  const start = useStartIncident(options);
  const close = useCloseIncident(options);
  const can = (action: IncidentAction) => row.actions.includes(action);
  if (!row.actions.length) {
    return row.status === "RESOLVED" && row.viewer === "owner" ? (
      <p className="rounded-2xl bg-sky-50 p-4 text-sm text-sky-900">{t("waitingTenant")}</p>
    ) : null;
  }

  return (
    <section className="rounded-2xl border bg-white p-5 md:p-6">
      <p className="text-sm text-slate-600">
        {t(
          row.viewer === "tenant"
            ? can("close")
              ? "askConfirm"
              : "waitingOwner"
            : "askOwner",
        )}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {can("resolve") ? (
          <Button size="lg" leftIcon={<CheckCircle2 />} onClick={() => setDialog("resolve")}>
            {t("action.resolve")}
          </Button>
        ) : null}
        {can("assign") ? (
          <Button
            size="lg"
            variant="outline"
            leftIcon={<Phone />}
            onClick={() => setDialog("assign")}
          >
            {t(row.technician_id ? "action.reassign" : "action.assign")}
          </Button>
        ) : null}
        {can("start") ? (
          <Button
            size="lg"
            variant="outline"
            leftIcon={<Hammer />}
            loading={start.isPending}
            onClick={() => start.mutate({ id: row.id, data: {} })}
          >
            {t(row.technician_id ? "action.startRepairer" : "action.start")}
          </Button>
        ) : null}
        {can("close") ? (
          <Button
            size="lg"
            leftIcon={<CheckCircle2 />}
            loading={close.isPending}
            onClick={() => close.mutate({ id: row.id, data: {} })}
          >
            {t("action.close")}
          </Button>
        ) : null}
        {can("reopen") ? (
          <Button
            size="lg"
            variant="outline"
            leftIcon={<RotateCcw />}
            onClick={() => setDialog("reopen")}
          >
            {t("action.reopen")}
          </Button>
        ) : null}
        {can("cancel") ? (
          <Button
            size="lg"
            variant="ghost"
            leftIcon={<XCircle />}
            onClick={() => setDialog("cancel")}
          >
            {t(
              row.viewer === "owner" && row.origin === "TENANT"
                ? "action.decline"
                : "action.cancel",
            )}
          </Button>
        ) : null}
      </div>
      {dialog ? (
        <ActionDialog row={row} action={dialog} onClose={() => setDialog(null)} />
      ) : null}
    </section>
  );
}
