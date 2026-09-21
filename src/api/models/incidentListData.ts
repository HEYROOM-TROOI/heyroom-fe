/* eslint-disable */
import type { IncidentListItem } from './incidentListItem';

/**
 * @nullable
 */
export type IncidentListData = {
  count: number;
  rows: IncidentListItem[];
  page: number;
  pageSize: number;
} | null;
