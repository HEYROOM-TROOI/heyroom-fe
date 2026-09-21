/* eslint-disable */
import type { ConfirmFileUpload200Data } from './confirmFileUpload200Data';
import type { Error } from './error';

export type ConfirmFileUpload200 = {
  success: boolean;
  data?: ConfirmFileUpload200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
