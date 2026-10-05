/* eslint-disable */
import type { TenantDashboardDataAvailabilityIncidents } from './tenantDashboardDataAvailabilityIncidents';
import type { TenantDashboardDataAvailabilityDeviceUsage } from './tenantDashboardDataAvailabilityDeviceUsage';
import type { TenantDashboardDataAvailabilityAiAssistant } from './tenantDashboardDataAvailabilityAiAssistant';

export type TenantDashboardDataAvailability = {
  incidents: TenantDashboardDataAvailabilityIncidents;
  device_usage: TenantDashboardDataAvailabilityDeviceUsage;
  ai_assistant: TenantDashboardDataAvailabilityAiAssistant;
};
