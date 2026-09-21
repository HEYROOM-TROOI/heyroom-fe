"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChartComponent } from "@/components/ui/chart";
import type { DashboardAnalyticsOccupancy } from "@/api/models";

interface Props {
  data: DashboardAnalyticsOccupancy;
}

export function OccupancyChart({ data }: Props) {
  const chartData = data.items.map((item) => ({
    name: item.label,
    value: item.value,
  }));

  return (
    <Card>
      <CardHeader className="mb-4">
        <div className="flex items-center justify-between">
          <CardTitle>Tỷ lệ lấp đầy</CardTitle>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {data.occupancy_rate}%
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <PieChartComponent data={chartData} height={160} showLegend />
      </CardContent>
    </Card>
  );
}
