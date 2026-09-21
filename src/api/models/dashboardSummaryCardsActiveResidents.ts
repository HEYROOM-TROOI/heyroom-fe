/* eslint-disable */
import type { DashboardSummaryCardsActiveResidentsComparison } from './dashboardSummaryCardsActiveResidentsComparison';

export type DashboardSummaryCardsActiveResidents = {
  /** @minimum 0 */
  value: number;
  /** @nullable */
  trend_percent: number | null;
  comparison: DashboardSummaryCardsActiveResidentsComparison;
};
