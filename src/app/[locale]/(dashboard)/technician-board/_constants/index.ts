import type { BadgeVariant } from "@/components/ui/badge";

// Labels live in the `operations` catalog (technicianBoard.priority /
// technicianBoard.status) and are resolved with t(labelKey) at render time.
export const priorityConfig: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  urgent: { labelKey: "technicianBoard.priority.urgent", variant: "danger" },
  high: { labelKey: "technicianBoard.priority.high", variant: "warning" },
  medium: { labelKey: "technicianBoard.priority.medium", variant: "info" },
  low: { labelKey: "technicianBoard.priority.low", variant: "default" },
};

export const statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  new: { labelKey: "technicianBoard.status.new", variant: "info" },
  assigned: { labelKey: "technicianBoard.status.assigned", variant: "warning" },
  in_progress: { labelKey: "technicianBoard.status.in_progress", variant: "info" },
  pending_material: {
    labelKey: "technicianBoard.status.pending_material",
    variant: "secondary",
  },
  completed: { labelKey: "technicianBoard.status.completed", variant: "success" },
  cancelled: { labelKey: "technicianBoard.status.cancelled", variant: "default" },
  on_hold: { labelKey: "technicianBoard.status.on_hold", variant: "info" },
};
