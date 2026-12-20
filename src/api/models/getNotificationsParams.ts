/* eslint-disable */
import type { GetNotificationsUnreadOnly } from './getNotificationsUnreadOnly';
import type { NotificationCategory } from './notificationCategory';
import type { NotificationLevel } from './notificationLevel';
import type { GetNotificationsLocale } from './getNotificationsLocale';

export type GetNotificationsParams = {
/**
 * @minimum 0
 * @exclusiveMinimum
 */
page?: number;
/**
 * @minimum 0
 * @maximum 50
 * @exclusiveMinimum
 */
pageSize?: number;
unread_only?: GetNotificationsUnreadOnly;
category?: NotificationCategory;
level?: NotificationLevel;
locale?: GetNotificationsLocale;
};
