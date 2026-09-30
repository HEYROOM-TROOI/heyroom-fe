/* eslint-disable */
import type { ContractVersionBody } from './contractVersionBody';
import type { ContractTerminationBodyAllOf } from './contractTerminationBodyAllOf';

export type ContractTerminationBody = ContractVersionBody & ContractTerminationBodyAllOf;
