/* eslint-disable */
import type { GetNotificationHistoryStatus } from './getNotificationHistoryStatus';

export type GetNotificationHistoryParams = {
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
property_id?: string;
status?: GetNotificationHistoryStatus;
};
