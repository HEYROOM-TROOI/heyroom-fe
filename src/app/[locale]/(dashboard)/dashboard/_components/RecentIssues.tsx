import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RecentIssue } from "../_types";

const priorityBadge: Record<
  RecentIssue["priority"],
  { label: string; variant: "danger" | "warning" | "secondary" | "default" }
> = {
  critical: { label: "Khẩn cấp", variant: "danger" },
  high: { label: "Cao", variant: "warning" },
  medium: { label: "Trung bình", variant: "secondary" },
  low: { label: "Thấp", variant: "default" },
};

const statusBadge: Record<
  RecentIssue["status"],
  { label: string; variant: "danger" | "warning" | "info" }
> = {
  open: { label: "Mới", variant: "danger" },
  assigned: { label: "Đã giao", variant: "warning" },
  in_progress: { label: "Đang xử lý", variant: "info" },
};

interface Props {
  issues: RecentIssue[];
}

export function RecentIssues({ issues }: Props) {
  return (
    <Card>
      <CardHeader className="mb-4 flex flex-row items-center justify-between">
        <CardTitle>Sự cố mới nhất</CardTitle>
        <Link
          href="/incidents"
          className="flex items-center gap-1 text-sm transition-colors hover:opacity-80"
          style={{ color: "var(--primary)" }}
        >
          Xem tất cả <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
          {issues.map((issue) => (
            <Link
              key={issue.id}
              href={`/incidents/${issue.id}`}
              className="-mx-4 flex items-start justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--surface-subtle)] sm:-mx-6 sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-sm font-medium"
                  style={{ color: "var(--text-primary)" }}
                >
                  {issue.title}
                </p>
                <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                  Phong {issue.room} · {issue.time}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge variant={priorityBadge[issue.priority].variant}>
                  {priorityBadge[issue.priority].label}
                </Badge>
                <Badge variant={statusBadge[issue.status].variant}>
                  {statusBadge[issue.status].label}
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
