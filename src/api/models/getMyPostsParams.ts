/* eslint-disable */
import type { PostModerationStatus } from './postModerationStatus';

export type GetMyPostsParams = {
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
status?: PostModerationStatus;
/**
 * @maxLength 120
 */
q?: string;
};
