"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChartComponent, CHART_COLORS } from "@/components/ui/chart";
import type { DashboardAnalyticsMonthlyFinance } from "@/api/models";

interface Props {
  data: DashboardAnalyticsMonthlyFinance;
}

function formatCurrency(value: number): string {
  if (value >= 1000000000) {
    return `${(value / 1000000000).toFixed(1)}T`;
  }
  return `${(value / 1000000).toFixed(0)}M`;
}

export function RevenueChart({ data }: Props) {
  const chartData = data.items.map((item) => ({
    month: item.label,
    revenue: item.revenue,
  }));

  return (
    <Card>
      <CardHeader className="mb-4">
        <div className="flex items-center justify-between">
          <CardTitle>Doanh thu theo tháng</CardTitle>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {data.period === "last_6_months" ? "6 tháng gần nhất" : data.period}
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <BarChartComponent
          data={chartData}
          dataKey="revenue"
          nameKey="month"
          height={220}
          color={CHART_COLORS.primary}
        />
        {data.expense_available ? (
          <div className="mt-4 flex items-center justify-center gap-6 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: CHART_COLORS.primary }}
              />
              <span style={{ color: "var(--text-muted)" }}>Doanh thu</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: CHART_COLORS.muted }}
              />
              <span style={{ color: "var(--text-muted)" }}>Chi tiêu</span>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
