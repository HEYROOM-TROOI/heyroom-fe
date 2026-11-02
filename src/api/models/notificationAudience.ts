/* eslint-disable */
import type { NotificationAudienceType } from './notificationAudienceType';

export interface NotificationAudience {
  type: NotificationAudienceType;
  property_id: string;
  building_id?: string;
  room_id?: string;
  resident_id?: string;
}
