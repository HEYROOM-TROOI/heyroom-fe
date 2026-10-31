import type { IncidentDetail } from "@/api/models/incidentDetail";
import type { BadgeVariant } from "@/components/ui/badge";

export interface IncidentDetailProps {
  incidentId: string;
}

export type IncidentDetailData = NonNullable<IncidentDetail>;

// Labels live in the `operations` catalog (incidents.viewStatus / incidents.priority)
// and are resolved with t(labelKey) at render time.
export const STATUS_CONFIG: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  new: { labelKey: "incidents.viewStatus.new", variant: "info" },
  in_progress: { labelKey: "incidents.viewStatus.in_progress", variant: "warning" },
  resolved: { labelKey: "incidents.viewStatus.resolved", variant: "success" },
  closed: { labelKey: "incidents.viewStatus.closed", variant: "default" },
  cancelled: { labelKey: "incidents.viewStatus.cancelled", variant: "danger" },
};

export const PRIORITY_CONFIG: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  low: { labelKey: "incidents.priority.low", variant: "default" },
  medium: { labelKey: "incidents.priority.medium", variant: "info" },
  high: { labelKey: "incidents.priority.high", variant: "warning" },
  urgent: { labelKey: "incidents.priority.urgent", variant: "danger" },
};
