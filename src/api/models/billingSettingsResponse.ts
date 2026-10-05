/* eslint-disable */
import type { BillingSettings } from './billingSettings';
import type { Error } from './error';

export interface BillingSettingsResponse {
  success: boolean;
  data?: BillingSettings;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
