/* eslint-disable */
import type { DeleteIncidentType200Data } from './deleteIncidentType200Data';
import type { Error } from './error';

export type DeleteIncidentType200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteIncidentType200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
