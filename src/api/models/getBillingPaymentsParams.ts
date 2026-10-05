/* eslint-disable */
import type { GetBillingPaymentsSortOrder } from './getBillingPaymentsSortOrder';
import type { GetBillingPaymentsStatus } from './getBillingPaymentsStatus';
import type { BillingPaymentMethod } from './billingPaymentMethod';

export type GetBillingPaymentsParams = {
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
sortOrder?: GetBillingPaymentsSortOrder;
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
status?: GetBillingPaymentsStatus;
method?: BillingPaymentMethod;
};
