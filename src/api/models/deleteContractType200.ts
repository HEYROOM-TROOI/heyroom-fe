/* eslint-disable */
import type { DeleteContractType200Data } from './deleteContractType200Data';
import type { Error } from './error';

export type DeleteContractType200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteContractType200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
