import * as React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: number | string;
  description?: string;
  icon?: LucideIcon;
  trend?: { value: number; label: string };
}

function StatCard({
  className,
  title,
  value,
  description,
  icon: Icon,
  trend,
  ...props
}: StatCardProps) {
  const isPositive = trend && trend.value >= 0;

  return (
    <div
      data-slot="stat-card"
      className={cn("rounded-2xl border p-5 md:p-6", className)}
      style={{
        borderColor: "var(--border)",
        background: "var(--surface)",
        boxShadow: "var(--shadow-sm)",
      }}
      {...props}
    >
      <div
        className="flex h-12 w-12 items-center justify-center rounded-xl"
        style={{ background: "var(--surface-subtle)" }}
      >
        {Icon && <Icon className="h-6 w-6" style={{ color: "var(--text-primary)" }} />}
      </div>

      <div className="mt-5 flex items-end justify-between">
        <div>
          <span className="text-sm" style={{ color: "var(--text-muted)" }}>
            {title}
          </span>
          <h4
            className="mt-2 text-2xl font-bold tabular-nums"
            style={{ color: "var(--text-primary)" }}
          >
            {typeof value === "number" ? formatNumber(value) : value}
          </h4>
          {description && (
            <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
              {description}
            </p>
          )}
        </div>
        {trend && (
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
            style={
              isPositive
                ? { background: "var(--success-light)", color: "var(--success)" }
                : { background: "var(--danger-light)", color: "var(--danger)" }
            }
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {isPositive ? "+" : ""}
            {trend.value}%
          </span>
        )}
      </div>
    </div>
  );
}

export { StatCard };
