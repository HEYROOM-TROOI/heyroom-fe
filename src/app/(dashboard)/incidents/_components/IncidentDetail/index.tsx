"use client";

import { useMemo } from "react";
import Link from "next/link";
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

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateStr));
}

export function IncidentDetail({ incidentId }: IncidentDetailProps) {
  const { data, isLoading, isError, isFetching } = useGetIncidentById(incidentId);

  const incident = data?.data;

  const statusConfig = useMemo(
    () =>
      STATUS_CONFIG[incident?.status ?? ""] ?? {
        label: incident?.status ?? "",
        variant: "default" as const,
      },
    [incident?.status],
  );

  const priorityConfig = useMemo(
    () =>
      PRIORITY_CONFIG[incident?.priority ?? ""] ?? {
        label: incident?.priority ?? "",
        variant: "default" as const,
      },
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
        title="Không thể tải chi tiết sự cố"
        description="Đã xảy ra lỗi khi tải dữ liệu."
      />
    );
  }

  if (!incident) {
    return (
      <Card>
        <CardContent className="py-12">
          <EmptyState
            title="Không tìm thấy sự cố"
            description={`Không có sự cố nào với ID: ${incidentId}`}
            action={
              <Link href="/incidents">
                <ArrowRight className="h-4 w-4" />
                Quay lại danh sách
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
            <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
            <Badge variant={priorityConfig.variant}>{priorityConfig.label}</Badge>
            <Link href={`/incidents/${incidentId}/edit`}>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Pencil className="h-3.5 w-3.5" />}
              >
                Chỉnh sửa
              </Button>
            </Link>
          </div>
        </div>
      </CardHeader>

      <CardContent className="mt-2 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoRow icon={AlertTriangle} label="Loại sự cố" value={incident.type_name} />
          <InfoRow icon={MapPin} label="Phòng" value={incident.room_name} />
          <InfoRow icon={MapPin} label="Căn hộ" value={incident.apartment_name} />
          <InfoRow icon={MapPin} label="Tòa nhà" value={incident.building_name} />
          <InfoRow
            icon={Calendar}
            label="Hạn xử lý"
            value={incident.deadline ? formatDate(incident.deadline) : null}
          />
          <InfoRow icon={Clock} label="Ngày tạo" value={formatDate(incident.created_at)} />
          {incident.updated_at && (
            <InfoRow
              icon={RefreshCw}
              label="Cập nhật lần cuối"
              value={formatDate(incident.updated_at)}
            />
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <SectionHeader title="Người báo cáo" />
            <PersonCard
              icon={User}
              title="Reporter"
              name={incident.reporter?.name}
              phone={incident.reporter?.phone}
              email={incident.reporter?.email}
            />
          </div>

          <div className="space-y-3">
            <SectionHeader title="Kỹ thuật viên" />
            <PersonCard
              icon={Wrench}
              title="Technician"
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
