/* eslint-disable */
import type { ExportAuditLogsToCsvSortOrder } from './exportAuditLogsToCsvSortOrder';

export type ExportAuditLogsToCsvParams = {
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
sortOrder?: ExportAuditLogsToCsvSortOrder;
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
/**
 * Maximum number of records to export (max 10000)
 * @minimum 1
 * @maximum 10000
 */
maxRecords?: number;
};
