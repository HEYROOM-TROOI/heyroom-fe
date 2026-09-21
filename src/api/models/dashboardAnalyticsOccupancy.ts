/* eslint-disable */
import type { DashboardAnalyticsOccupancyTitle } from './dashboardAnalyticsOccupancyTitle';
import type { DashboardAnalyticsOccupancySubtitle } from './dashboardAnalyticsOccupancySubtitle';
import type { DashboardAnalyticsOccupancyPeriod } from './dashboardAnalyticsOccupancyPeriod';
import type { DashboardAnalyticsOccupancyUnit } from './dashboardAnalyticsOccupancyUnit';
import type { DashboardAnalyticsOccupancyMaintenanceDefinition } from './dashboardAnalyticsOccupancyMaintenanceDefinition';
import type { DashboardAnalyticsOccupancyItemsItem } from './dashboardAnalyticsOccupancyItemsItem';

export type DashboardAnalyticsOccupancy = {
  title: DashboardAnalyticsOccupancyTitle;
  subtitle: DashboardAnalyticsOccupancySubtitle;
  period: DashboardAnalyticsOccupancyPeriod;
  unit: DashboardAnalyticsOccupancyUnit;
  /** @minimum 0 */
  total: number;
  /** @minimum 0 */
  available_capacity: number;
  /** @minimum 0 */
  occupied: number;
  /** @minimum 0 */
  vacant: number;
  /** @minimum 0 */
  maintenance: number;
  /**
   * @minimum 0
   * @maximum 100
   */
  occupancy_rate: number;
  /**
   * @minimum 0
   * @maximum 100
   */
  available_occupancy_rate: number;
  maintenance_definition: DashboardAnalyticsOccupancyMaintenanceDefinition;
  items: DashboardAnalyticsOccupancyItemsItem[];
};
