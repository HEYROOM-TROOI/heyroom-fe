/* eslint-disable */
import type { DeleteAccountByOtp200Data } from './deleteAccountByOtp200Data';
import type { Error } from './error';

export type DeleteAccountByOtp200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteAccountByOtp200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
