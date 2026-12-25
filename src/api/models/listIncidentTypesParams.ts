/* eslint-disable */
import type { ListIncidentTypesSortOrder } from './listIncidentTypesSortOrder';

export type ListIncidentTypesParams = {
/**
 * @pattern ^\d{1,6}$
 */
page?: string;
/**
 * @pattern ^\d{1,3}$
 */
pageSize?: string;
property_id?: string;
/**
 * @maxLength 50
 */
sortField?: string;
sortOrder?: ListIncidentTypesSortOrder;
};
