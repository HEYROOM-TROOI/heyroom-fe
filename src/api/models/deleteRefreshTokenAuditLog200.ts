/* eslint-disable */
import type { DeleteRefreshTokenAuditLog200Data } from './deleteRefreshTokenAuditLog200Data';
import type { Error } from './error';

export type DeleteRefreshTokenAuditLog200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteRefreshTokenAuditLog200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
