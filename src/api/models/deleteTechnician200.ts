/* eslint-disable */
import type { DeleteTechnician200Data } from './deleteTechnician200Data';
import type { Error } from './error';

export type DeleteTechnician200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteTechnician200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
