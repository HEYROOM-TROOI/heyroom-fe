/* eslint-disable */
import type { ContractStatus } from './contractStatus';
import type { ContractEventToStatusAllOf } from './contractEventToStatusAllOf';

export type ContractEventToStatus = ContractStatus & ContractEventToStatusAllOf;
