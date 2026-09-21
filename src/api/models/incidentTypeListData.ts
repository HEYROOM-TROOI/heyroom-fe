/* eslint-disable */
import type { IncidentType } from './incidentType';

/**
 * @nullable
 */
export type IncidentTypeListData = {
  count: number;
  rows: IncidentType[];
  page: number;
  pageSize: number;
} | null;
