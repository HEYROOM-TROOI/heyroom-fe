/* eslint-disable */
import type { DashboardAnalyticsOccupancyItemsItemStatus } from './dashboardAnalyticsOccupancyItemsItemStatus';
import type { DashboardAnalyticsOccupancyItemsItemLabel } from './dashboardAnalyticsOccupancyItemsItemLabel';

export type DashboardAnalyticsOccupancyItemsItem = {
  status: DashboardAnalyticsOccupancyItemsItemStatus;
  label: DashboardAnalyticsOccupancyItemsItemLabel;
  /** @minimum 0 */
  value: number;
  /**
   * @minimum 0
   * @maximum 100
   */
  percentage: number;
};
