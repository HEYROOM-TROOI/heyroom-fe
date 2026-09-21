/* eslint-disable */
import type { GetResidentsSortOrder } from './getResidentsSortOrder';

export type GetResidentsParams = {
/**
 * Filter residents by residence-record status. Supported values: not_registered, in_progress, returned, registered, expiring_soon, expired, pending_deletion, deleted. Residents without a residence record are included in not_registered.
 */
filters?: string;
/**
 * sortField, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 */
sortField?: string;
/**
 * sort order, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 */
sortOrder?: GetResidentsSortOrder;
/**
 * page, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 * @minimum 0
 * @exclusiveMinimum
 */
page?: number;
/**
 * pageSize, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 * @minimum 0
 * @maximum 100
 * @exclusiveMinimum
 */
pageSize?: number;
};
