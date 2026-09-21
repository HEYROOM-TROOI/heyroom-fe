/* eslint-disable */
import type { DeleteAuthAuditLog200Data } from './deleteAuthAuditLog200Data';
import type { Error } from './error';

export type DeleteAuthAuditLog200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteAuthAuditLog200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
