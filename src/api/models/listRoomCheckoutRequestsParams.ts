/* eslint-disable */
import type { ListRoomCheckoutRequestsStatus } from './listRoomCheckoutRequestsStatus';

export type ListRoomCheckoutRequestsParams = {
status?: ListRoomCheckoutRequestsStatus;
/**
 * Search resident by full name, email, phone, or ID card
 * @minLength 1
 * @maxLength 200
 */
search?: string;
/**
 * @minimum 0
 * @exclusiveMinimum
 */
page?: number;
/**
 * @minimum 0
 * @maximum 100
 * @exclusiveMinimum
 */
limit?: number;
};
