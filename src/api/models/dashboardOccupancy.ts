/* eslint-disable */
import type { DashboardOccupancyUnit } from './dashboardOccupancyUnit';
import type { DashboardOccupancyDefinition } from './dashboardOccupancyDefinition';

export interface DashboardOccupancy {
  unit: DashboardOccupancyUnit;
  definition: DashboardOccupancyDefinition;
  total_rooms: number;
  rentable_rooms: number;
  occupied_rooms: number;
  vacant_rooms: number;
  reserved_rooms: number;
  maintenance_rooms: number;
  status_conflicts: number;
  /** @nullable */
  rate_percent: number | null;
}
