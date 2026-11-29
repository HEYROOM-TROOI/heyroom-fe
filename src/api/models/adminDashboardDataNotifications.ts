/* eslint-disable */

/**
 * Follows the property_id filter only when the entity carries a property (inquiries, listings, contracts); otherwise platform-wide.
 */
export type AdminDashboardDataNotifications = {
  /** Delivery attempts that failed in the last 7 days, excluding the intentional terminal states NO_ACTIVE_DEVICE and PUSH_DISABLED_BY_PREFERENCE */
  failed_7d: number;
  expired_7d: number;
};
