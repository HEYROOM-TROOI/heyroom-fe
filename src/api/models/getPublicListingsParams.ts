/* eslint-disable */
import type { GetPublicListingsSortOrder } from './getPublicListingsSortOrder';
import type { GetPublicListingsPropertyType } from './getPublicListingsPropertyType';

export type GetPublicListingsParams = {
/**
 * filter, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 */
filters?: string;
/**
 * sortField, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 */
sortField?: string;
/**
 * sort order, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 */
sortOrder?: GetPublicListingsSortOrder;
/**
 * page, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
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
q?: string;
/**
 * @maxLength 100
 */
city?: string;
/**
 * @maxLength 100
 */
district?: string;
/**
 * @maxLength 100
 */
ward?: string;
property_type?: GetPublicListingsPropertyType;
/**
 * @minimum 0
 * @maximum 1000000000
 * @nullable
 */
min_rent?: number | null;
/**
 * @minimum 0
 * @maximum 1000000000
 * @nullable
 */
max_rent?: number | null;
};
