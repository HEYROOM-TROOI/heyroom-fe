/* eslint-disable */
import type { DashboardIncidentAnalyticsIncidentTrendTitle } from './dashboardIncidentAnalyticsIncidentTrendTitle';
import type { DashboardIncidentAnalyticsIncidentTrendSubtitle } from './dashboardIncidentAnalyticsIncidentTrendSubtitle';
import type { DashboardIncidentAnalyticsIncidentTrendPeriod } from './dashboardIncidentAnalyticsIncidentTrendPeriod';
import type { DashboardIncidentAnalyticsIncidentTrendMetric } from './dashboardIncidentAnalyticsIncidentTrendMetric';
import type { DashboardIncidentAnalyticsIncidentTrendTimeDefinition } from './dashboardIncidentAnalyticsIncidentTrendTimeDefinition';
import type { DashboardIncidentAnalyticsIncidentTrendItemsItem } from './dashboardIncidentAnalyticsIncidentTrendItemsItem';

export type DashboardIncidentAnalyticsIncidentTrend = {
  title: DashboardIncidentAnalyticsIncidentTrendTitle;
  subtitle: DashboardIncidentAnalyticsIncidentTrendSubtitle;
  period: DashboardIncidentAnalyticsIncidentTrendPeriod;
  metric: DashboardIncidentAnalyticsIncidentTrendMetric;
  time_definition: DashboardIncidentAnalyticsIncidentTrendTimeDefinition;
  items: DashboardIncidentAnalyticsIncidentTrendItemsItem[];
};
