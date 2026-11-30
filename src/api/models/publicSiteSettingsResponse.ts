/* eslint-disable */
import type { PublicSiteSettingsResponseData } from './publicSiteSettingsResponseData';
import type { Error } from './error';

export interface PublicSiteSettingsResponse {
  success: boolean;
  /** @nullable */
  data?: PublicSiteSettingsResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
