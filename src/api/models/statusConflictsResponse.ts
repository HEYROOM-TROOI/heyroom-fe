/* eslint-disable */
import type { StatusConflictsData } from './statusConflictsData';
import type { Error } from './error';

export interface StatusConflictsResponse {
  success: boolean;
  data?: StatusConflictsData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
