/* eslint-disable */
import type { AddResidentDocuments200DataItem } from './addResidentDocuments200DataItem';
import type { Error } from './error';

export type AddResidentDocuments200 = {
  success: boolean;
  /** @nullable */
  data?: AddResidentDocuments200DataItem[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
