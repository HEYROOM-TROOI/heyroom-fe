/* eslint-disable */
import type { GetNotificationTemplatesStatus } from './getNotificationTemplatesStatus';

export type GetNotificationTemplatesParams = {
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
/**
 * @maxLength 120
 */
search?: string;
status?: GetNotificationTemplatesStatus;
};
