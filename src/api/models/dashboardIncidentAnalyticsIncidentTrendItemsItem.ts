/* eslint-disable */

export type DashboardIncidentAnalyticsIncidentTrendItemsItem = {
  /** @pattern ^\d{4}-W\d{2}$ */
  week: string;
  /** @pattern ^Tuần [1-6]$ */
  label: string;
  start_date: string;
  end_date: string;
  /** @minimum 0 */
  resolved: number;
};
