/* eslint-disable */
import type { GetManagedPropertyListingsSortOrder } from './getManagedPropertyListingsSortOrder';
import type { ManagedPropertyListingStatus } from './managedPropertyListingStatus';

export type GetManagedPropertyListingsParams = {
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
sortOrder?: GetManagedPropertyListingsSortOrder;
/**
 * page, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 * @minimum 0
 * @exclusiveMinimum
 */
page?: number;
/**
 * @minimum 0
 * @maximum 100
 * @exclusiveMinimum
 */
pageSize?: number;
/**
 * @maxLength 120
 */
q?: string;
/**
 * @maxLength 3700
 */
property_ids?: string;
status?: ManagedPropertyListingStatus;
};
