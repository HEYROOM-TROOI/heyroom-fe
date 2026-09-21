/* eslint-disable */
import type { DeleteIncidentFile200Data } from './deleteIncidentFile200Data';
import type { Error } from './error';

export type DeleteIncidentFile200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteIncidentFile200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
