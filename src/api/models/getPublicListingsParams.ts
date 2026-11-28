/* eslint-disable */
import type { GetPublicListingsSortOrder } from './getPublicListingsSortOrder';
import type { GetPublicListingsPropertyType } from './getPublicListingsPropertyType';
import type { GetPublicListingsSort } from './getPublicListingsSort';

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
 * Number of matching listings to skip. Overrides the offset calculated from page.
 * @minimum 0
 * @maximum 2147483647
 * @nullable
 */
offset?: number | null;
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
 * Comma-separated property types matched with OR. Takes precedence over property_type.
 * @pattern ^(HOUSE|MINI_APARTMENT|DORM|OTHER)(,(HOUSE|MINI_APARTMENT|DORM|OTHER)){0,3}$
 */
property_types?: string;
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
/**
 * @minimum 0
 * @maximum 99999999.99
 * @nullable
 */
min_area?: number | null;
/**
 * @minimum 0
 * @maximum 99999999.99
 * @nullable
 */
max_area?: number | null;
/**
 * Result ordering: cheapest or priciest public room rent first (rooms without rent data last), or newest first.
 */
sort?: GetPublicListingsSort;
};
