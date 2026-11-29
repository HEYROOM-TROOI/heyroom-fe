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
import type { AdminDashboardDataMarketplace } from './adminDashboardDataMarketplace';
import type { AdminDashboardDataContent } from './adminDashboardDataContent';
import type { AdminDashboardDataContracts } from './adminDashboardDataContracts';
import type { AdminDashboardDataNotifications } from './adminDashboardDataNotifications';
import type { AdminDashboardDataAudit } from './adminDashboardDataAudit';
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
  marketplace: AdminDashboardDataMarketplace;
  /** Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide. */
  content: AdminDashboardDataContent;
  /** Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide. */
  contracts: AdminDashboardDataContracts;
  /** Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide. */
  notifications: AdminDashboardDataNotifications;
  /** Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide. */
  audit: AdminDashboardDataAudit;
  finance_context: AdminDashboardDataFinanceContext;
} | null;
