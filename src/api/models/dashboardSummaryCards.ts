/* eslint-disable */
import type { DashboardSummaryCardsActiveResidents } from './dashboardSummaryCardsActiveResidents';
import type { DashboardSummaryCardsMovedOut } from './dashboardSummaryCardsMovedOut';
import type { DashboardSummaryCardsUnpaidBills } from './dashboardSummaryCardsUnpaidBills';
import type { DashboardSummaryCardsOpenIncidents } from './dashboardSummaryCardsOpenIncidents';
import type { DashboardSummaryCardsPostsThisWeek } from './dashboardSummaryCardsPostsThisWeek';
import type { DashboardSummaryCardsNotificationsToday } from './dashboardSummaryCardsNotificationsToday';
import type { DashboardSummaryCardsIncidentsInProgress } from './dashboardSummaryCardsIncidentsInProgress';
import type { DashboardSummaryCardsPendingReview } from './dashboardSummaryCardsPendingReview';

export type DashboardSummaryCards = {
  active_residents: DashboardSummaryCardsActiveResidents;
  moved_out: DashboardSummaryCardsMovedOut;
  unpaid_bills: DashboardSummaryCardsUnpaidBills;
  open_incidents: DashboardSummaryCardsOpenIncidents;
  posts_this_week: DashboardSummaryCardsPostsThisWeek;
  notifications_today: DashboardSummaryCardsNotificationsToday;
  incidents_in_progress: DashboardSummaryCardsIncidentsInProgress;
  pending_review: DashboardSummaryCardsPendingReview;
};
