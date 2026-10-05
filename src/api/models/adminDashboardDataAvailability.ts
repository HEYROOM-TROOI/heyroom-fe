/* eslint-disable */
import type { AdminDashboardDataAvailabilityIncidents } from './adminDashboardDataAvailabilityIncidents';
import type { AdminDashboardDataAvailabilityDeviceUsage } from './adminDashboardDataAvailabilityDeviceUsage';
import type { AdminDashboardDataAvailabilityAiAssistant } from './adminDashboardDataAvailabilityAiAssistant';

export type AdminDashboardDataAvailability = {
  incidents: AdminDashboardDataAvailabilityIncidents;
  device_usage: AdminDashboardDataAvailabilityDeviceUsage;
  ai_assistant: AdminDashboardDataAvailabilityAiAssistant;
};
