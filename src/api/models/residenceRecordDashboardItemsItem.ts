/* eslint-disable */
import type { ResidenceRecordDashboardItemsItemStatus } from './residenceRecordDashboardItemsItemStatus';
import type { ResidenceRecordDashboardItemsItemLabel } from './residenceRecordDashboardItemsItemLabel';

export type ResidenceRecordDashboardItemsItem = {
  status: ResidenceRecordDashboardItemsItemStatus;
  label: ResidenceRecordDashboardItemsItemLabel;
  /** @minimum 0 */
  count: number;
  /**
   * @minimum 0
   * @maximum 100
   */
  percentage: number;
};
