/* eslint-disable */
import type { AdminDashboardDataOperationsIncidents } from './adminDashboardDataOperationsIncidents';
import type { AdminDashboardDataOperationsDevices } from './adminDashboardDataOperationsDevices';

export type AdminDashboardDataOperations = {
  incidents: AdminDashboardDataOperationsIncidents;
  devices: AdminDashboardDataOperationsDevices;
};
