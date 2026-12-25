"use client";

import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Phone } from "lucide-react";
import type { IncidentPriority, IncidentStatus, ServiceTicketStatus } from "@/api/models";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { messagingKeys } from "@/lib/api/messaging";
import { cn } from "@/lib/utils";

const STATUS_VARIANT: Record<IncidentStatus, BadgeVariant> = {
  REPORTED: "danger",
  ASSIGNED: "info",
  IN_PROGRESS: "warning",
  RESOLVED: "info",
  CLOSED: "success",
  CANCELLED: "default",
};
export const TICKET_VARIANT: Record<ServiceTicketStatus, BadgeVariant> = {
  NEW: "danger",
  IN_PROGRESS: "warning",
  RESOLVED: "success",
};

export function IncidentBadges({
  status,
  priority,
}: {
  status: IncidentStatus;
  priority: IncidentPriority;
}) {
  const t = useTranslations("operations.incidents");
  return (
    <span className="flex shrink-0 flex-wrap items-center gap-1.5">
      <PriorityBadge priority={priority} />
      <Badge variant={STATUS_VARIANT[status]}>{t(`status.${status}`)}</Badge>
    </span>
  );
}

/** Only what stands out gets a badge; normal and low stay quiet. */
export function PriorityBadge({ priority }: { priority: IncidentPriority }) {
  const t = useTranslations("operations.incidents");
  return priority === "URGENT" || priority === "HIGH" ? (
    <Badge variant="danger">{t(`priority.${priority}`)}</Badge>
  ) : null;
}

export function PhoneLink({ phone, label }: { phone: string; label?: string }) {
  return (
    <a
      href={`tel:${phone.replace(/[^\d+]/g, "")}`}
      className="inline-flex items-center gap-1.5 font-medium text-[#123b70] underline-offset-4 hover:underline"
    >
      <Phone className="size-3.5" aria-hidden />
      {label ? `${label} · ${phone}` : phone}
    </a>
  );
}

/** One switch instead of four priority levels: the reporter only knows whether it can wait. */
export function UrgentSwitch({
  checked,
  hint,
  onChange,
}: {
  checked: boolean;
  hint?: string;
  onChange: (urgent: boolean) => void;
}) {
  const t = useTranslations("operations.incidents");
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border p-3">
      <span id="urgent-label" className="text-sm">
        <span className="block font-medium text-slate-800">{t("urgent")}</span>
        <span className="block text-xs text-slate-500">{hint ?? t("urgentHint")}</span>
      </span>
      <Switch checked={checked} onCheckedChange={onChange} aria-labelledby="urgent-label" />
    </div>
  );
}

export function FilterTabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium",
            value === tab.value
              ? "bg-[#123b70] text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200",
          )}
        >
          {tab.label}
          {tab.count ? ` (${tab.count})` : ""}
        </button>
      ))}
    </div>
  );
}

/** Every write here can change lists, details, technicians' jobs and the ticket's chat. */
export function useRefreshIncidents() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          /^\/api\/v1\/(incidents|incident-types|technicians|service-tickets)/.test(
            String(queryKey[0]),
          ),
      }),
      queryClient.invalidateQueries({ queryKey: messagingKeys.all }),
    ]);
}
