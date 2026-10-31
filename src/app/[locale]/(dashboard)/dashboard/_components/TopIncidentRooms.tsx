"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GroupedBarChartComponent, CHART_COLORS } from "@/components/ui/chart";
import type { DashboardIncidentAnalyticsTopIncidentRooms } from "@/api/models";

interface Props {
  data: DashboardIncidentAnalyticsTopIncidentRooms;
}

export function TopIncidentRooms({ data }: Props) {
  const chartData = data.items.map((item) => ({
    name: item.apartment_code || item.room_code,
    open: item.open,
    resolved: item.resolved,
  }));

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader className="mb-4">
          <CardTitle>{data.title}</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="py-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
            Chưa có dữ liệu sự cố trong tháng này
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="mb-4">
        <CardTitle>{data.title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <GroupedBarChartComponent
          data={chartData}
          nameKey="name"
          bars={[
            { dataKey: "open", name: "Đang mở", color: CHART_COLORS.danger },
            { dataKey: "resolved", name: "Đã giải quyết", color: CHART_COLORS.success },
          ]}
          height={180}
        />
      </CardContent>
    </Card>
  );
}
