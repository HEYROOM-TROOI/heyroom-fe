/* eslint-disable */
import type { GetOwnerDirectoryStatus } from './getOwnerDirectoryStatus';

export type GetOwnerDirectoryParams = {
/**
 * @minimum 1
 */
page?: number;
/**
 * @minimum 1
 * @maximum 100
 */
pageSize?: number;
/**
 * @maxLength 120
 */
search?: string;
status?: GetOwnerDirectoryStatus;
};
