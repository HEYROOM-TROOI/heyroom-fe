/* eslint-disable */
import type { UpdateResidentDocumentAdmin200Data } from './updateResidentDocumentAdmin200Data';
import type { Error } from './error';

export type UpdateResidentDocumentAdmin200 = {
  success: boolean;
  data?: UpdateResidentDocumentAdmin200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
