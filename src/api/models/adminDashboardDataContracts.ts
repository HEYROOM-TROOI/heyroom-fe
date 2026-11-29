/* eslint-disable */

/**
 * Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide.
 */
export type AdminDashboardDataContracts = {
  pending_signature: number;
  signed_awaiting_activation: number;
  ending_within_window: number;
  window_days: number;
};
