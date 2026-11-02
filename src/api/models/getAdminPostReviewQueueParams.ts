/* eslint-disable */
import type { PostEditorialCategory } from './postEditorialCategory';

export type GetAdminPostReviewQueueParams = {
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
category?: PostEditorialCategory;
};
