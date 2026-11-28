/* eslint-disable */
import type { AiCapabilitiesResponseData } from './aiCapabilitiesResponseData';
import type { Error } from './error';

export interface AiCapabilitiesResponse {
  success: boolean;
  /** @nullable */
  data?: AiCapabilitiesResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
