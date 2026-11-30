/* eslint-disable */
import type { GetContractsSortOrder } from './getContractsSortOrder';
import type { ContractStatus } from './contractStatus';

export type GetContractsParams = {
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
sortOrder?: GetContractsSortOrder;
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
property_id?: string;
resident_id?: string;
status?: ContractStatus;
/**
 * Narrow to ACTIVE/ENDING_SOON contracts whose end_date falls inside [today, today + N] (inclusive, Asia/Ho_Chi_Minh). Combines with `status` by AND — a non-expiring status yields an empty list.
 * @minimum 1
 * @maximum 365
 */
expiring_within_days?: number;
};
