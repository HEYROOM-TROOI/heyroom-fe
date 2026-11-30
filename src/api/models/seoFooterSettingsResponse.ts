/* eslint-disable */
import type { SeoFooterSettingsResponseData } from './seoFooterSettingsResponseData';
import type { Error } from './error';

export interface SeoFooterSettingsResponse {
  success: boolean;
  /** @nullable */
  data?: SeoFooterSettingsResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
