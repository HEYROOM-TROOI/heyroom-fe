/* eslint-disable */
import type { IncidentFile } from './incidentFile';

/**
 * @nullable
 */
export type IncidentFileListData = {
  count: number;
  rows: IncidentFile[];
  page: number;
  pageSize: number;
} | null;
