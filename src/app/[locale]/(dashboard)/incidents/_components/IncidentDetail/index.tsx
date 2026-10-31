"use client";

import { useMemo } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  MapPin,
  User,
  Wrench,
  AlertTriangle,
  Calendar,
  Clock,
  Hash,
  ArrowRight,
  RefreshCw,
  Pencil,
} from "lucide-react";
import parse from "html-react-parser";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
  Spinner,
  Button,
} from "@/components/ui";
import { AlertBanner } from "@/components/ui/alert-banner";
import { EmptyState } from "@/components/ui/empty-state";
import { useGetIncidentById } from "@/api/endpoints/incidents";
import { useFormat } from "@/lib/i18n/use-format";
import { STATUS_CONFIG, PRIORITY_CONFIG, type IncidentDetailProps } from "./_types";

function InfoRow({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | null;
  className?: string;
}) {
  if (!value) return null;
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-[var(--text-tertiary)]">{label}</p>
        <p className="text-sm font-medium text-[var(--text-primary)]">{value}</p>
      </div>
    </div>
  );
}

function PersonCard({
  icon: Icon,
  title,
  name,
  phone,
  email,
}: {
  icon: React.ElementType;
  title: string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary-light)]">
        <Icon className="h-4 w-4 text-[var(--primary)]" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-[var(--text-tertiary)]">{title}</p>
        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
          {name || "—"}
        </p>
        {phone && <p className="truncate text-xs text-[var(--text-secondary)]">{phone}</p>}
        {email && <p className="truncate text-xs text-[var(--text-secondary)]">{email}</p>}
      </div>
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      <div className="h-px flex-1 bg-[var(--border)]" />
    </div>
  );
}

export function IncidentDetail({ incidentId }: IncidentDetailProps) {
  const t = useTranslations("operations");
  const fmt = useFormat();
  const { data, isLoading, isError, isFetching } = useGetIncidentById(incidentId);

  const incident = data?.data;

  const statusConfig = useMemo(
    () => STATUS_CONFIG[incident?.status ?? ""],
    [incident?.status],
  );

  const priorityConfig = useMemo(
    () => PRIORITY_CONFIG[incident?.priority ?? ""],
    [incident?.priority],
  );

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-16">
          <Spinner />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <AlertBanner
        variant="error"
        title={t("incidents.detail.loadErrorTitle")}
        description={t("incidents.detail.loadErrorDescription")}
      />
    );
  }

  if (!incident) {
    return (
      <Card>
        <CardContent className="py-12">
          <EmptyState
            title={t("incidents.detail.notFoundTitle")}
            description={t("incidents.detail.notFoundDescription", { id: incidentId })}
            action={
              <Link href="/incidents">
                <ArrowRight className="h-4 w-4" />
                {t("incidents.detail.backToList")}
              </Link>
            }
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="relative">
      {isFetching && !isLoading && (
        <div className="absolute top-4 right-4 z-10">
          <RefreshCw className="h-4 w-4 animate-spin text-[var(--text-tertiary)]" />
        </div>
      )}
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-xl font-bold">{incident.title}</CardTitle>
              {incident.code && (
                <Badge variant="secondary" className="font-mono text-xs">
                  <Hash className="h-3 w-3" />
                  {incident.code}
                </Badge>
              )}
            </div>
            {incident.description && (
              <div className="mt-2 text-sm text-[var(--text-secondary)]">
                {parse(incident.description)}
              </div>
            )}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2">
            <Badge variant={statusConfig?.variant ?? "default"}>
              {statusConfig ? t(statusConfig.labelKey) : (incident.status ?? "")}
            </Badge>
            <Badge variant={priorityConfig?.variant ?? "default"}>
              {priorityConfig ? t(priorityConfig.labelKey) : (incident.priority ?? "")}
            </Badge>
            <Link href={`/incidents/${incidentId}/edit`}>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
              >
                {t("incidents.detail.edit")}
              </Button>
            </Link>
          </div>
        </div>
      </CardHeader>

      <CardContent className="mt-2 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoRow
            icon={AlertTriangle}
            label={t("incidents.detail.typeLabel")}
            value={incident.type_name}
          />
          <InfoRow
            icon={MapPin}
            label={t("incidents.detail.roomLabel")}
            value={incident.room_name}
          />
          <InfoRow
            icon={MapPin}
            label={t("incidents.detail.apartmentLabel")}
            value={incident.apartment_name}
          />
          <InfoRow
            icon={MapPin}
            label={t("incidents.detail.buildingLabel")}
            value={incident.building_name}
          />
          <InfoRow
            icon={Calendar}
            label={t("incidents.detail.deadlineLabel")}
            value={incident.deadline ? fmt.date(incident.deadline) : null}
          />
          <InfoRow
            icon={Clock}
            label={t("incidents.detail.createdAtLabel")}
            value={fmt.dateTime(incident.created_at)}
          />
          {incident.updated_at && (
            <InfoRow
              icon={RefreshCw}
              label={t("incidents.detail.updatedAtLabel")}
              value={fmt.dateTime(incident.updated_at)}
            />
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <SectionHeader title={t("incidents.detail.reporterSection")} />
            <PersonCard
              icon={User}
              title={t("incidents.detail.reporterTitle")}
              name={incident.reporter?.name}
              phone={incident.reporter?.phone}
              email={incident.reporter?.email}
            />
          </div>

          <div className="space-y-3">
            <SectionHeader title={t("incidents.detail.technicianSection")} />
            <PersonCard
              icon={Wrench}
              title={t("incidents.detail.technicianTitle")}
              name={incident.technician?.name}
              phone={incident.technician?.phone}
              email={incident.technician?.email}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
