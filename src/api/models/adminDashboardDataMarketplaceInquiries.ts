/* eslint-disable */
import type { AdminDashboardDataMarketplaceInquiriesByStatus } from './adminDashboardDataMarketplaceInquiriesByStatus';

/**
 * Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide.
 */
export type AdminDashboardDataMarketplaceInquiries = {
  by_status: AdminDashboardDataMarketplaceInquiriesByStatus;
  /** @nullable */
  oldest_pending_at: string | null;
};
