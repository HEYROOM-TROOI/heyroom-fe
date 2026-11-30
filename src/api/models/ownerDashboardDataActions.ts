/* eslint-disable */
import type { OwnerDashboardDataActionsTenantOnboarding } from './ownerDashboardDataActionsTenantOnboarding';
import type { OwnerDashboardDataActionsUpcomingViewings } from './ownerDashboardDataActionsUpcomingViewings';

export type OwnerDashboardDataActions = {
  pending_inquiries: number;
  signed_future_contracts: number;
  pending_signature_contracts: number;
  ending_contracts: number;
  contract_expiry_window_days: number;
  draft_bills: number;
  bills_needing_attention: number;
  contracts_without_bill: number;
  tenant_onboarding: OwnerDashboardDataActionsTenantOnboarding;
  upcoming_viewings: OwnerDashboardDataActionsUpcomingViewings;
  vacant_rooms_without_active_listing: number;
};
