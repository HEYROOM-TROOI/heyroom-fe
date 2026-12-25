/* eslint-disable */
import type { ListIncidentsScope } from './listIncidentsScope';
import type { ListIncidentsStatus } from './listIncidentsStatus';
import type { ListIncidentsSortOrder } from './listIncidentsSortOrder';

export type ListIncidentsParams = {
/**
 * @pattern ^\d{1,6}$
 */
page?: string;
/**
 * @pattern ^\d{1,3}$
 */
pageSize?: string;
scope?: ListIncidentsScope;
status?: typeof ListIncidentsStatus[keyof typeof ListIncidentsStatus] ;
property_id?: string;
room_id?: string;
type_id?: string;
/**
 * @maxLength 100
 */
search?: string;
/**
 * @maxLength 50
 */
sortField?: string;
sortOrder?: ListIncidentsSortOrder;
};
