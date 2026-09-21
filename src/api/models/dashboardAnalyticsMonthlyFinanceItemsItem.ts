/* eslint-disable */
import type { DashboardAnalyticsMonthlyFinanceItemsItemExpense } from './dashboardAnalyticsMonthlyFinanceItemsItemExpense';

export type DashboardAnalyticsMonthlyFinanceItemsItem = {
  /** @pattern ^\d{4}-(0[1-9]|1[0-2])$ */
  month: string;
  /** @pattern ^T([1-9]|1[0-2])$ */
  label: string;
  /** @minimum 0 */
  revenue: number;
  /** @nullable */
  expense: DashboardAnalyticsMonthlyFinanceItemsItemExpense;
};
