/* eslint-disable */
import type { DeletePasswordResetToken200Data } from './deletePasswordResetToken200Data';
import type { Error } from './error';

export type DeletePasswordResetToken200 = {
  success: boolean;
  /** @nullable */
  data?: DeletePasswordResetToken200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
