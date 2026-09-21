/* eslint-disable */
import type { NotificationMutateBodyUserId } from './notificationMutateBodyUserId';
import type { NotificationMutateBodyType } from './notificationMutateBodyType';
import type { NotificationMutateBodyChannel } from './notificationMutateBodyChannel';
import type { NotificationMutateBodyPlatform } from './notificationMutateBodyPlatform';
import type { NotificationMutateBodyData } from './notificationMutateBodyData';

export interface NotificationMutateBody {
  /**
   * @minLength 1
   * @maxLength 255
   */
  title: string;
  /**
   * @minLength 1
   * @maxLength 2000
   */
  body: string;
  user_id?: NotificationMutateBodyUserId;
  type?: NotificationMutateBodyType;
  channel?: NotificationMutateBodyChannel;
  /** @nullable */
  platform?: NotificationMutateBodyPlatform;
  /** @nullable */
  data?: NotificationMutateBodyData;
  /** @nullable */
  tenant_id?: string | null;
  /** @nullable */
  scheduled_at?: string | null;
  /** @nullable */
  priority?: number | null;
}
