/* eslint-disable */
import type { DashboardSummaryCards } from './dashboardSummaryCards';

/**
 * @nullable
 */
export type DashboardSummary = {
  generated_at: string;
  cards: DashboardSummaryCards;
} | null;
