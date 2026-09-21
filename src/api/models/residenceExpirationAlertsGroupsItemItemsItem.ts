/* eslint-disable */
import type { ResidenceExpirationAlertsGroupsItemItemsItemStatus } from './residenceExpirationAlertsGroupsItemItemsItemStatus';
import type { ResidenceExpirationAlertsGroupsItemItemsItemAlertBeforeDays } from './residenceExpirationAlertsGroupsItemItemsItemAlertBeforeDays';

export type ResidenceExpirationAlertsGroupsItemItemsItem = {
  resident_id: string;
  resident_name: string;
  /** @nullable */
  phone: string | null;
  residence_record_id: string;
  status: ResidenceExpirationAlertsGroupsItemItemsItemStatus;
  /** @nullable */
  record_code: string | null;
  /** @nullable */
  registration_date: string | null;
  expiration_date: string;
  /** @nullable */
  processor: string | null;
  /**
   * @minimum 0
   * @maximum 30
   */
  days_remaining: number;
  alert_before_days: typeof ResidenceExpirationAlertsGroupsItemItemsItemAlertBeforeDays[keyof typeof ResidenceExpirationAlertsGroupsItemItemsItemAlertBeforeDays] ;
};
