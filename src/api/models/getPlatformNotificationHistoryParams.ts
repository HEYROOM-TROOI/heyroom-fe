/* eslint-disable */
import type { GetPlatformNotificationHistoryStatus } from './getPlatformNotificationHistoryStatus';

export type GetPlatformNotificationHistoryParams = {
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
status?: GetPlatformNotificationHistoryStatus;
};
