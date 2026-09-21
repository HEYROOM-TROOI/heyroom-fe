/* eslint-disable */
import type { DeleteBed200Data } from './deleteBed200Data';
import type { Error } from './error';

export type DeleteBed200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteBed200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
