"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChartComponent, CHART_COLORS } from "@/components/ui/chart";
import type { DashboardIncidentAnalyticsIncidentTrend } from "@/api/models";

interface Props {
  data: DashboardIncidentAnalyticsIncidentTrend;
}

export function IssuesChart({ data }: Props) {
  const chartData = data.items.map((item) => ({
    week: item.label,
    resolved: item.resolved,
  }));

  return (
    <Card>
      <CardHeader className="mb-4">
        <div className="flex items-center justify-between">
          <CardTitle>{data.title}</CardTitle>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {data.subtitle}
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <AreaChartComponent
          data={chartData}
          dataKey="resolved"
          nameKey="week"
          height={180}
          color={CHART_COLORS.success}
        />
        <div className="mt-3 flex items-center justify-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: CHART_COLORS.success }}
            />
            <span style={{ color: "var(--text-muted)" }}>Đã giải quyết</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
