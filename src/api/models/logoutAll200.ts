/* eslint-disable */
import type { LogoutAll200Data } from './logoutAll200Data';
import type { Error } from './error';

export type LogoutAll200 = {
  success: boolean;
  /** @nullable */
  data?: LogoutAll200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
