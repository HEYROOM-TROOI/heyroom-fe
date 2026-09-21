/* eslint-disable */
import type { ResidenceExpirationAlertsGroupsItem } from './residenceExpirationAlertsGroupsItem';

/**
 * @nullable
 */
export type ResidenceExpirationAlerts = {
  generated_at: string;
  /** @minimum 0 */
  total: number;
  /**
   * @minItems 1
   * @maxItems 3
   */
  groups: ResidenceExpirationAlertsGroupsItem[];
} | null;
