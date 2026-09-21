/* eslint-disable */
import type { DeleteUserSessionsDetailed200Data } from './deleteUserSessionsDetailed200Data';
import type { Error } from './error';

export type DeleteUserSessionsDetailed200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteUserSessionsDetailed200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
