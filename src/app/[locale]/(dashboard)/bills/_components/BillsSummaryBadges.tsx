import { Badge } from "@/components/ui/badge";
import type { BadgeVariant } from "@/components/ui/badge";

interface SummaryItem {
  label: string;
  value: number;
  variant: BadgeVariant;
}

interface Props {
  items: SummaryItem[];
}

export function BillsSummaryBadges({ items }: Props) {
  return (
    <div className="flex flex-wrap gap-3">
      {items.map(({ label, value, variant }) => (
        <div
          key={label}
          className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-1.5"
        >
          <Badge variant={variant}>{value}</Badge>
          <span className="text-sm text-gray-600">{label}</span>
        </div>
      ))}
    </div>
  );
}
