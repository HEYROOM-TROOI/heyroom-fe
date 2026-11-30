/* eslint-disable */
import type { PostModerationStatus } from './postModerationStatus';
import type { PostEditorialCategory } from './postEditorialCategory';

export type GetAdminPostsParams = {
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
category?: PostEditorialCategory;
/**
 * @minLength 1
 * @maxLength 100
 */
q?: string;
};
