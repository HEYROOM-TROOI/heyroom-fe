/* eslint-disable */
import type { DashboardIncidentAnalyticsIncidentTrend } from './dashboardIncidentAnalyticsIncidentTrend';
import type { DashboardIncidentAnalyticsTopIncidentRooms } from './dashboardIncidentAnalyticsTopIncidentRooms';

/**
 * @nullable
 */
export type DashboardIncidentAnalytics = {
  generated_at: string;
  incident_trend: DashboardIncidentAnalyticsIncidentTrend;
  top_incident_rooms: DashboardIncidentAnalyticsTopIncidentRooms;
} | null;
