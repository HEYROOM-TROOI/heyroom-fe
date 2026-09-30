/* eslint-disable */
import type { ContractStatus } from './contractStatus';
import type { ContractEventFromStatusAllOf } from './contractEventFromStatusAllOf';

export type ContractEventFromStatus = ContractStatus & ContractEventFromStatusAllOf;
