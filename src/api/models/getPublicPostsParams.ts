/* eslint-disable */
import type { PostEditorialCategory } from './postEditorialCategory';
import type { PostLocale } from './postLocale';

export type GetPublicPostsParams = {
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
locale?: PostLocale;
/**
 * @maxLength 120
 */
q?: string;
};
