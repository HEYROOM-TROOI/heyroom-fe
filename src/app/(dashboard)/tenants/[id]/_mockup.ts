import type { BadgeVariant } from "@/components/ui/badge";

export const statusConfig: Record<string, { label: string; variant: BadgeVariant }> = {
  active: {
    label: "Đang ở",
    variant: "secondary",
  },
  inactive: {
    label: "Đã rời",
    variant: "default",
  },
};
