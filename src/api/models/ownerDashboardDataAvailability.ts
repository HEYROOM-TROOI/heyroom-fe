/* eslint-disable */
import type { OwnerDashboardDataAvailabilityIncidents } from './ownerDashboardDataAvailabilityIncidents';
import type { OwnerDashboardDataAvailabilityDeviceUsage } from './ownerDashboardDataAvailabilityDeviceUsage';
import type { OwnerDashboardDataAvailabilityAiAssistant } from './ownerDashboardDataAvailabilityAiAssistant';

export type OwnerDashboardDataAvailability = {
  incidents: OwnerDashboardDataAvailabilityIncidents;
  device_usage: OwnerDashboardDataAvailabilityDeviceUsage;
  ai_assistant: OwnerDashboardDataAvailabilityAiAssistant;
};
