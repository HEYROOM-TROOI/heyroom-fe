/* eslint-disable */
import type { DashboardAnalyticsMonthlyFinanceTitle } from './dashboardAnalyticsMonthlyFinanceTitle';
import type { DashboardAnalyticsMonthlyFinancePeriod } from './dashboardAnalyticsMonthlyFinancePeriod';
import type { DashboardAnalyticsMonthlyFinanceRevenueDefinition } from './dashboardAnalyticsMonthlyFinanceRevenueDefinition';
import type { DashboardAnalyticsMonthlyFinanceItemsItem } from './dashboardAnalyticsMonthlyFinanceItemsItem';

export type DashboardAnalyticsMonthlyFinance = {
  title: DashboardAnalyticsMonthlyFinanceTitle;
  period: DashboardAnalyticsMonthlyFinancePeriod;
  revenue_definition: DashboardAnalyticsMonthlyFinanceRevenueDefinition;
  expense_available: boolean;
  items: DashboardAnalyticsMonthlyFinanceItemsItem[];
};
