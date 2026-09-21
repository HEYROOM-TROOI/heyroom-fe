/* eslint-disable */
import type { ResidenceRecordDashboardItemsItem } from './residenceRecordDashboardItemsItem';

/**
 * @nullable
 */
export type ResidenceRecordDashboard = {
  /** @minimum 0 */
  total: number;
  /** @minimum 0 */
  total_residents: number;
  /** @minimum 0 */
  registered: number;
  /** @minimum 0 */
  not_registered: number;
  /** @minimum 0 */
  in_progress: number;
  /** @minimum 0 */
  returned: number;
  /** @minimum 0 */
  expiring_soon: number;
  /** @minimum 0 */
  expired: number;
  /** @minimum 0 */
  pending_deletion: number;
  /** @minimum 0 */
  deleted: number;
  items: ResidenceRecordDashboardItemsItem[];
} | null;
