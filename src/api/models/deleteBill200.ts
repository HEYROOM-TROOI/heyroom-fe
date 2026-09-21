/* eslint-disable */
import type { DeleteBill200Data } from './deleteBill200Data';
import type { Error } from './error';

export type DeleteBill200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteBill200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
