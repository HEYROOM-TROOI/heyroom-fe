import type { BadgeVariant } from "@/components/ui/badge";

/** Label keys resolve in the `tenants` namespace (`mockup.detailStatuses.*`). */
export const statusConfig: Record<string, { labelKey: string; variant: BadgeVariant }> = {
  active: {
    labelKey: "mockup.detailStatuses.active",
    variant: "secondary",
  },
  inactive: {
    labelKey: "mockup.detailStatuses.inactive",
    variant: "default",
  },
};
