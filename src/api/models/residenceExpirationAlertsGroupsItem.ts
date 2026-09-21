/* eslint-disable */
import type { ResidenceExpirationAlertsGroupsItemAlertBeforeDays } from './residenceExpirationAlertsGroupsItemAlertBeforeDays';
import type { ResidenceExpirationAlertsGroupsItemLabel } from './residenceExpirationAlertsGroupsItemLabel';
import type { ResidenceExpirationAlertsGroupsItemItemsItem } from './residenceExpirationAlertsGroupsItemItemsItem';

export type ResidenceExpirationAlertsGroupsItem = {
  alert_before_days: typeof ResidenceExpirationAlertsGroupsItemAlertBeforeDays[keyof typeof ResidenceExpirationAlertsGroupsItemAlertBeforeDays] ;
  label: ResidenceExpirationAlertsGroupsItemLabel;
  /** @minimum 0 */
  count: number;
  items: ResidenceExpirationAlertsGroupsItemItemsItem[];
};
