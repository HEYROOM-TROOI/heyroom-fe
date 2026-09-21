/* eslint-disable */
import type { DashboardIncidentAnalyticsTopIncidentRoomsTitle } from './dashboardIncidentAnalyticsTopIncidentRoomsTitle';
import type { DashboardIncidentAnalyticsTopIncidentRoomsSubtitle } from './dashboardIncidentAnalyticsTopIncidentRoomsSubtitle';
import type { DashboardIncidentAnalyticsTopIncidentRoomsPeriod } from './dashboardIncidentAnalyticsTopIncidentRoomsPeriod';
import type { DashboardIncidentAnalyticsTopIncidentRoomsRankingDefinition } from './dashboardIncidentAnalyticsTopIncidentRoomsRankingDefinition';
import type { DashboardIncidentAnalyticsTopIncidentRoomsItemsItem } from './dashboardIncidentAnalyticsTopIncidentRoomsItemsItem';

export type DashboardIncidentAnalyticsTopIncidentRooms = {
  title: DashboardIncidentAnalyticsTopIncidentRoomsTitle;
  subtitle: DashboardIncidentAnalyticsTopIncidentRoomsSubtitle;
  period: DashboardIncidentAnalyticsTopIncidentRoomsPeriod;
  ranking_definition: DashboardIncidentAnalyticsTopIncidentRoomsRankingDefinition;
  /** @maxItems 5 */
  items: DashboardIncidentAnalyticsTopIncidentRoomsItemsItem[];
};
