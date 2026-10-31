import type { IncidentPriorityConfig, IncidentStatusConfig } from "../_types";

// Labels live in the `operations` catalog (incidents.status / incidents.statusDetail /
// incidents.syncStatus / incidents.priority) and are resolved with t(labelKey) at render.
export const INCIDENT_STATUS_CONFIG: IncidentStatusConfig = {
  new: { labelKey: "incidents.status.new", variant: "info" },
  assigned: { labelKey: "incidents.status.assigned", variant: "warning" },
  in_progress: { labelKey: "incidents.status.in_progress", variant: "secondary" },
  pending_material: { labelKey: "incidents.status.pending_material", variant: "secondary" },
  completed: { labelKey: "incidents.status.completed", variant: "success" },
  cancelled: { labelKey: "incidents.status.cancelled", variant: "default" },
  on_hold: { labelKey: "incidents.status.on_hold", variant: "default" },
};

export const INCIDENT_DETAIL_STATUS_CONFIG: IncidentStatusConfig = {
  new: { labelKey: "incidents.statusDetail.new", variant: "info" },
  assigned: { labelKey: "incidents.statusDetail.assigned", variant: "warning" },
  in_progress: { labelKey: "incidents.statusDetail.in_progress", variant: "secondary" },
  pending_material: {
    labelKey: "incidents.statusDetail.pending_material",
    variant: "secondary",
  },
  completed: { labelKey: "incidents.statusDetail.completed", variant: "success" },
  cancelled: { labelKey: "incidents.statusDetail.cancelled", variant: "default" },
  on_hold: { labelKey: "incidents.statusDetail.on_hold", variant: "default" },
};

export const INCIDENT_PRIORITY_CONFIG: IncidentPriorityConfig = {
  low: { labelKey: "incidents.priority.low", variant: "success" },
  medium: { labelKey: "incidents.priority.medium", variant: "warning" },
  high: { labelKey: "incidents.priority.high", variant: "danger" },
  urgent: { labelKey: "incidents.priority.urgent", variant: "danger" },
};

export const INCIDENT_BASE_SYNC_STATUS_CONFIG: IncidentStatusConfig = {
  synced: { labelKey: "incidents.syncStatus.synced", variant: "success" },
  pending: { labelKey: "incidents.syncStatus.pending", variant: "warning" },
  processing: { labelKey: "incidents.syncStatus.processing", variant: "secondary" },
  failed: { labelKey: "incidents.syncStatus.failed", variant: "danger" },
  unknown: { labelKey: "incidents.syncStatus.unknown", variant: "default" },
  not_requested: { labelKey: "incidents.syncStatus.not_requested", variant: "default" },
};

export const INCIDENT_ACTIVE_STATUS = ["assigned", "in_progress", "pending_material"];
