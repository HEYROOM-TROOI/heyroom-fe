/* eslint-disable */
import type { ResidenceExpirationAlerts } from './residenceExpirationAlerts';
import type { Error } from './error';

export interface ResidenceExpirationAlertsResponse {
  success: boolean;
  data?: ResidenceExpirationAlerts;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
