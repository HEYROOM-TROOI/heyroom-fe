/* eslint-disable */

export type AdminDashboardDataPlatform = {
  users: number;
  owners: number;
  residents: number;
  pending_owner_applications: number;
  /**
   * Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide.
   * @nullable
   */
  oldest_pending_owner_application_at: string | null;
};
