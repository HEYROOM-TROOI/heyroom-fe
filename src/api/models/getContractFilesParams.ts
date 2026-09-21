/* eslint-disable */
import type { GetContractFilesSortOrder } from './getContractFilesSortOrder';

export type GetContractFilesParams = {
/**
 * Filter for soft delete behavior. Default: deleted_at==null (excludes soft-deleted records). To include soft-deleted records, omit this filter or use deleted_at!=null. Visit https://www.npmjs.com/package/sequelize-api-paginate for syntax.
 */
filters?: string;
/**
 * sortField, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 */
sortField?: string;
/**
 * sort order, visit https://www.npmjs.com/package/sequelize-api-paginate for syntax
 */
sortOrder?: GetContractFilesSortOrder;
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
