"use client";

import { Spinner } from "@/components/ui";
import { AlertBanner } from "@/components/ui/alert-banner";
import { PremiumPageHeader } from "@/components/ui/premium-page-header";
import { PremiumChartCard } from "@/components/ui/premium-chart-card";
import { PremiumDashboardAlerts } from "./_components/PremiumDashboardAlerts";
import { PremiumStatCards } from "./_components/PremiumStatCards";
import { PremiumQuickActions } from "./_components/PremiumQuickActions";
import { RevenueChart } from "./_components/RevenueChart";
import { IssuesChart } from "./_components/IssuesChart";
import { OccupancyChart } from "./_components/OccupancyChart";
import { TopIncidentRooms } from "./_components/TopIncidentRooms";
import {
  useGetDashboardSummary,
  useGetDashboardAnalytics,
  useGetDashboardIncidentAnalytics,
} from "@/api/endpoints/dashboard";
import { motion } from "framer-motion";

export default function DashboardOverview() {
  const {
    data: summaryData,
    isLoading: isLoadingSummary,
    isError: isErrorSummary,
  } = useGetDashboardSummary();
  const { data: analyticsData, isLoading: isLoadingAnalytics } = useGetDashboardAnalytics();
  const { data: incidentsData, isLoading: isLoadingIncidents } =
    useGetDashboardIncidentAnalytics();

  const summary = summaryData?.data;
  const analytics = analyticsData?.data;
  const incidents = incidentsData?.data;

  const generatedAt = summary?.generated_at
    ? new Date(summary.generated_at).toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : new Date().toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

  if (isLoadingSummary) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  if (isErrorSummary || !summary) {
    return (
      <AlertBanner
        variant="error"
        title="Không thể tải dữ liệu dashboard"
        description="Đã xảy ra lỗi khi tải dữ liệu tổng quan."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <PremiumPageHeader title="Tổng quan" description={`Cập nhật lúc: ${generatedAt}`} />

      <PremiumDashboardAlerts
        billsOverdue={summary.cards.unpaid_bills.overdue}
        issuesNew={summary.cards.open_incidents.new}
      />

      <PremiumStatCards cards={summary.cards} />

      <motion.div
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <div className="lg:col-span-8">
          <PremiumChartCard
            title="Doanh thu theo tháng"
            subtitle="6 tháng gần nhất"
            delay={0.65}
          >
            {isLoadingAnalytics || !analytics ? (
              <Spinner />
            ) : (
              <RevenueChart data={analytics.monthly_finance} />
            )}
          </PremiumChartCard>
        </div>
        <div className="lg:col-span-4">
          <PremiumChartCard title="Tỷ lệ lấp đầy" subtitle="Tháng hiện tại" delay={0.7}>
            {isLoadingAnalytics || !analytics ? (
              <Spinner />
            ) : (
              <OccupancyChart data={analytics.occupancy} />
            )}
          </PremiumChartCard>
        </div>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.75 }}
      >
        <div className="lg:col-span-5">
          <PremiumChartCard title="Sự cố đã giải quyết" subtitle="Xu hướng 6 tuần" delay={0.8}>
            {isLoadingIncidents || !incidents ? (
              <Spinner />
            ) : (
              <IssuesChart data={incidents.incident_trend} />
            )}
          </PremiumChartCard>
        </div>
        <div className="lg:col-span-7">
          <PremiumChartCard
            title="Phòng nhiều sự cố nhất"
            subtitle="Top 5 tháng này"
            delay={0.85}
          >
            {isLoadingIncidents || !incidents ? (
              <Spinner />
            ) : (
              <TopIncidentRooms data={incidents.top_incident_rooms} />
            )}
          </PremiumChartCard>
        </div>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        <div className="lg:col-span-12">
          <PremiumChartCard title="Thao tác nhanh" subtitle="Truy cập nhanh" delay={0.95}>
            <PremiumQuickActions />
          </PremiumChartCard>
        </div>
      </motion.div>
    </div>
  );
}
