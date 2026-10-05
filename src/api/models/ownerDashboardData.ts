/* eslint-disable */
import type { OwnerDashboardDataRole } from './ownerDashboardDataRole';
import type { OwnerDashboardDataPropertiesItem } from './ownerDashboardDataPropertiesItem';
import type { DashboardOccupancy } from './dashboardOccupancy';
import type { OwnerDashboardDataPropertyOccupancyItem } from './ownerDashboardDataPropertyOccupancyItem';
import type { OwnerDashboardDataCurrentResidents } from './ownerDashboardDataCurrentResidents';
import type { OwnerDashboardDataFinance } from './ownerDashboardDataFinance';
import type { OwnerDashboardDataOperations } from './ownerDashboardDataOperations';
import type { OwnerDashboardDataAvailability } from './ownerDashboardDataAvailability';
import type { OwnerDashboardDataActions } from './ownerDashboardDataActions';

/**
 * @nullable
 */
export type OwnerDashboardData = {
  role: OwnerDashboardDataRole;
  generated_at: string;
  as_of: string;
  timezone: string;
  period: string;
  /** @nullable */
  selected_property_id: string | null;
  properties: OwnerDashboardDataPropertiesItem[];
  occupancy: DashboardOccupancy;
  property_occupancy: OwnerDashboardDataPropertyOccupancyItem[];
  current_residents: OwnerDashboardDataCurrentResidents;
  finance: OwnerDashboardDataFinance;
  operations: OwnerDashboardDataOperations;
  availability: OwnerDashboardDataAvailability;
  actions: OwnerDashboardDataActions;
} | null;
