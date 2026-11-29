/* eslint-disable */
import type { AdminDashboardDataMarketplaceInquiries } from './adminDashboardDataMarketplaceInquiries';
import type { AdminDashboardDataMarketplaceListings } from './adminDashboardDataMarketplaceListings';

export type AdminDashboardDataMarketplace = {
  /** Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide. */
  inquiries: AdminDashboardDataMarketplaceInquiries;
  /** Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide. */
  listings: AdminDashboardDataMarketplaceListings;
};
