/* eslint-disable */

export type DashboardIncidentAnalyticsTopIncidentRoomsItemsItem = {
  /**
   * @minimum 1
   * @maximum 5
   */
  rank: number;
  room_id: string;
  room_code: string;
  room_name: string;
  apartment_id: string;
  apartment_code: string;
  /** @minimum 0 */
  open: number;
  /** @minimum 0 */
  resolved: number;
  /** @minimum 0 */
  total: number;
};
