/* eslint-disable */
import type { ResidentDocument } from './residentDocument';
import type { Error } from './error';

export type CreateResidentDocumentsFromToken200 = {
  success: boolean;
  /** @nullable */
  data?: ResidentDocument[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
