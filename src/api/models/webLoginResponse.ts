/* eslint-disable */
import type { WebLoginData } from './webLoginData';
import type { Error } from './error';

export interface WebLoginResponse {
  success: boolean;
  data?: WebLoginData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
