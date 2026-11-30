/* eslint-disable */

/**
 * Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide.
 */
export type AdminDashboardDataMarketplaceListings = {
  DRAFT: number;
  PUBLISHED: number;
  ARCHIVED: number;
  published_without_rentable_room: number;
};
