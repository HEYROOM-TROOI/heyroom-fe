/* eslint-disable */
import type { DashboardSummaryCardsPostsThisWeekComparison } from './dashboardSummaryCardsPostsThisWeekComparison';

export type DashboardSummaryCardsPostsThisWeek = {
  /** @minimum 0 */
  value: number;
  /** @nullable */
  trend_percent: number | null;
  comparison: DashboardSummaryCardsPostsThisWeekComparison;
};
