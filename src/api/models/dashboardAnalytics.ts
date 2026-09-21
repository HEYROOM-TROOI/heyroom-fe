/* eslint-disable */
import type { DashboardAnalyticsCurrency } from './dashboardAnalyticsCurrency';
import type { DashboardAnalyticsMonthlyFinance } from './dashboardAnalyticsMonthlyFinance';
import type { DashboardAnalyticsOccupancy } from './dashboardAnalyticsOccupancy';

/**
 * @nullable
 */
export type DashboardAnalytics = {
  generated_at: string;
  currency: DashboardAnalyticsCurrency;
  monthly_finance: DashboardAnalyticsMonthlyFinance;
  occupancy: DashboardAnalyticsOccupancy;
} | null;
