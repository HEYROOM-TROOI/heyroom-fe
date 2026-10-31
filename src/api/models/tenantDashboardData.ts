/* eslint-disable */
import type { TenantDashboardDataRole } from './tenantDashboardDataRole';
import type { TenantDashboardDataContractsItem } from './tenantDashboardDataContractsItem';
import type { TenantDashboardDataBillsItem } from './tenantDashboardDataBillsItem';
import type { TenantDashboardDataOnboarding } from './tenantDashboardDataOnboarding';
import type { TenantDashboardDataIncidents } from './tenantDashboardDataIncidents';
import type { TenantDashboardDataNextDueBill } from './tenantDashboardDataNextDueBill';
import type { TenantDashboardDataUsageDefinition } from './tenantDashboardDataUsageDefinition';
import type { TenantDashboardDataAvailability } from './tenantDashboardDataAvailability';

/**
 * @nullable
 */
export type TenantDashboardData = {
  role: TenantDashboardDataRole;
  generated_at: string;
  as_of: string;
  timezone: string;
  contracts: TenantDashboardDataContractsItem[];
  bills: TenantDashboardDataBillsItem[];
  onboarding: TenantDashboardDataOnboarding;
  incidents: TenantDashboardDataIncidents;
  /** @nullable */
  next_due_bill: TenantDashboardDataNextDueBill;
  usage_definition: TenantDashboardDataUsageDefinition;
  availability: TenantDashboardDataAvailability;
} | null;
