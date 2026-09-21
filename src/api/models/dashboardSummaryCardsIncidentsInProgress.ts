/* eslint-disable */
import type { DashboardSummaryCardsIncidentsInProgressTrendPercent } from './dashboardSummaryCardsIncidentsInProgressTrendPercent';

export type DashboardSummaryCardsIncidentsInProgress = {
  /** @minimum 0 */
  value: number;
  /** @nullable */
  trend_percent: DashboardSummaryCardsIncidentsInProgressTrendPercent;
  trend_available: boolean;
};
