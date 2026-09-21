"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GroupedBarChartComponent, CHART_COLORS } from "@/components/ui/chart";
import type { ApartmentIssueRank } from "../_types";

interface Props {
  apartments: ApartmentIssueRank[];
}

export function TopApartments({ apartments }: Props) {
  const chartData = apartments.map((apt) => ({
    name: apt.name,
    open: apt.openIssues,
    resolved: apt.resolved,
  }));

  return (
    <Card>
      <CardHeader className="mb-4">
        <CardTitle>Phòng nhiều sự cố nhất</CardTitle>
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
