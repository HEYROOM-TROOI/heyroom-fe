/* eslint-disable */
import type { Error } from './error';

export type DeleteContractFile200 = {
  success: boolean;
  /** @nullable */
  data?: boolean | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
