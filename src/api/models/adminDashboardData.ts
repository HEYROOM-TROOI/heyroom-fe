/* eslint-disable */
import type { AdminDashboardDataRole } from './adminDashboardDataRole';
import type { AdminDashboardDataPropertiesItem } from './adminDashboardDataPropertiesItem';
import type { DashboardOccupancy } from './dashboardOccupancy';
import type { AdminDashboardDataPropertyOccupancyItem } from './adminDashboardDataPropertyOccupancyItem';
import type { AdminDashboardDataCurrentResidents } from './adminDashboardDataCurrentResidents';
import type { AdminDashboardDataFinance } from './adminDashboardDataFinance';
import type { AdminDashboardDataOperations } from './adminDashboardDataOperations';
import type { AdminDashboardDataAvailability } from './adminDashboardDataAvailability';
import type { AdminDashboardDataPlatform } from './adminDashboardDataPlatform';
import type { AdminDashboardDataFinanceContext } from './adminDashboardDataFinanceContext';

/**
 * @nullable
 */
export type AdminDashboardData = {
  role: AdminDashboardDataRole;
  generated_at: string;
  as_of: string;
  timezone: string;
  period: string;
  /** @nullable */
  selected_property_id: string | null;
  properties: AdminDashboardDataPropertiesItem[];
  occupancy: DashboardOccupancy;
  property_occupancy: AdminDashboardDataPropertyOccupancyItem[];
  current_residents: AdminDashboardDataCurrentResidents;
  finance: AdminDashboardDataFinance;
  operations: AdminDashboardDataOperations;
  availability: AdminDashboardDataAvailability;
  platform: AdminDashboardDataPlatform;
  finance_context: AdminDashboardDataFinanceContext;
} | null;
