/* eslint-disable */
import type { GetNotificationsUnreadOnly } from './getNotificationsUnreadOnly';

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
};
