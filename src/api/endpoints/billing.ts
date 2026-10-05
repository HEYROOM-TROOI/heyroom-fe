/* eslint-disable */
import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  BillListResponse,
  BillResponse,
  BillVersionBody,
  BillingGenerationResponse,
  BillingPaymentListResponse,
  BillingPaymentResponse,
  BillingSettingsBody,
  BillingSettingsResponse,
  CreateBillingPaymentBody,
  ErrorResponse,
  GenerateBillsBody,
  GetBillingBillsParams,
  GetBillingPaymentsParams,
  InvoiceResponse,
  RejectBillingPaymentBody,
  UpdateDraftBillBody,
  VoidInvoiceBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List bills in the actor scope
 */
export const getBillingBills = (
    params?: GetBillingBillsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillListResponse>(
      {url: `/api/v1/bills`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetBillingBillsQueryKey = (params?: GetBillingBillsParams,) => {
    return [
    `/api/v1/bills`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetBillingBillsQueryOptions = <TData = Awaited<ReturnType<typeof getBillingBills>>, TError = ErrorResponse>(params?: GetBillingBillsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBills>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBillingBillsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBillingBills>>> = ({ signal }) => getBillingBills(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBillingBills>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBillingBillsQueryResult = NonNullable<Awaited<ReturnType<typeof getBillingBills>>>
export type GetBillingBillsQueryError = ErrorResponse


export function useGetBillingBills<TData = Awaited<ReturnType<typeof getBillingBills>>, TError = ErrorResponse>(
 params: undefined |  GetBillingBillsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBills>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBillingBills>>,
          TError,
          Awaited<ReturnType<typeof getBillingBills>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBillingBills<TData = Awaited<ReturnType<typeof getBillingBills>>, TError = ErrorResponse>(
 params?: GetBillingBillsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBills>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBillingBills>>,
          TError,
          Awaited<ReturnType<typeof getBillingBills>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBillingBills<TData = Awaited<ReturnType<typeof getBillingBills>>, TError = ErrorResponse>(
 params?: GetBillingBillsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBills>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List bills in the actor scope
 */

export function useGetBillingBills<TData = Awaited<ReturnType<typeof getBillingBills>>, TError = ErrorResponse>(
 params?: GetBillingBillsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBills>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetBillingBillsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Generate idempotent monthly bill drafts from active contracts and approved readings
 */
export const generateBillingBills = (
    generateBillsBody: GenerateBillsBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillingGenerationResponse>(
      {url: `/api/v1/bills`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: generateBillsBody, signal
    },
      );
    }
  


export const getGenerateBillingBillsMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof generateBillingBills>>, TError,{data: GenerateBillsBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof generateBillingBills>>, TError,{data: GenerateBillsBody}, TContext> => {

const mutationKey = ['generateBillingBills'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof generateBillingBills>>, {data: GenerateBillsBody}> = (props) => {
          const {data} = props ?? {};

          return  generateBillingBills(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type GenerateBillingBillsMutationResult = NonNullable<Awaited<ReturnType<typeof generateBillingBills>>>
    export type GenerateBillingBillsMutationBody = GenerateBillsBody
    export type GenerateBillingBillsMutationError = ErrorResponse

    /**
 * @summary Generate idempotent monthly bill drafts from active contracts and approved readings
 */
export const useGenerateBillingBills = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof generateBillingBills>>, TError,{data: GenerateBillsBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof generateBillingBills>>,
        TError,
        {data: GenerateBillsBody},
        TContext
      > => {

      const mutationOptions = getGenerateBillingBillsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary List recorded payment reports and receipts in the actor scope
 */
export const getBillingPayments = (
    params?: GetBillingPaymentsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillingPaymentListResponse>(
      {url: `/api/v1/payments`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetBillingPaymentsQueryKey = (params?: GetBillingPaymentsParams,) => {
    return [
    `/api/v1/payments`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetBillingPaymentsQueryOptions = <TData = Awaited<ReturnType<typeof getBillingPayments>>, TError = ErrorResponse>(params?: GetBillingPaymentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingPayments>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBillingPaymentsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBillingPayments>>> = ({ signal }) => getBillingPayments(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBillingPayments>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBillingPaymentsQueryResult = NonNullable<Awaited<ReturnType<typeof getBillingPayments>>>
export type GetBillingPaymentsQueryError = ErrorResponse


export function useGetBillingPayments<TData = Awaited<ReturnType<typeof getBillingPayments>>, TError = ErrorResponse>(
 params: undefined |  GetBillingPaymentsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingPayments>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBillingPayments>>,
          TError,
          Awaited<ReturnType<typeof getBillingPayments>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBillingPayments<TData = Awaited<ReturnType<typeof getBillingPayments>>, TError = ErrorResponse>(
 params?: GetBillingPaymentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingPayments>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBillingPayments>>,
          TError,
          Awaited<ReturnType<typeof getBillingPayments>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBillingPayments<TData = Awaited<ReturnType<typeof getBillingPayments>>, TError = ErrorResponse>(
 params?: GetBillingPaymentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingPayments>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List recorded payment reports and receipts in the actor scope
 */

export function useGetBillingPayments<TData = Awaited<ReturnType<typeof getBillingPayments>>, TError = ErrorResponse>(
 params?: GetBillingPaymentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingPayments>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetBillingPaymentsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Get bill, snapshots, payments and internal statement in actor scope
 */
export const getBillingBill = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillResponse>(
      {url: `/api/v1/bills/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetBillingBillQueryKey = (id?: string,) => {
    return [
    `/api/v1/bills/${id}`
    ] as const;
    }

    
export const getGetBillingBillQueryOptions = <TData = Awaited<ReturnType<typeof getBillingBill>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBill>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBillingBillQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBillingBill>>> = ({ signal }) => getBillingBill(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBillingBill>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBillingBillQueryResult = NonNullable<Awaited<ReturnType<typeof getBillingBill>>>
export type GetBillingBillQueryError = ErrorResponse


export function useGetBillingBill<TData = Awaited<ReturnType<typeof getBillingBill>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBill>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBillingBill>>,
          TError,
          Awaited<ReturnType<typeof getBillingBill>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBillingBill<TData = Awaited<ReturnType<typeof getBillingBill>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBill>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBillingBill>>,
          TError,
          Awaited<ReturnType<typeof getBillingBill>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBillingBill<TData = Awaited<ReturnType<typeof getBillingBill>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBill>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get bill, snapshots, payments and internal statement in actor scope
 */

export function useGetBillingBill<TData = Awaited<ReturnType<typeof getBillingBill>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillingBill>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetBillingBillQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Edit line snapshots on a draft bill with version check
 */
export const updateBillingDraft = (
    id: string,
    updateDraftBillBody: UpdateDraftBillBody,
 ) => {
      
      
      return mainInstance<BillResponse>(
      {url: `/api/v1/bills/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: updateDraftBillBody
    },
      );
    }
  


export const getUpdateBillingDraftMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateBillingDraft>>, TError,{id: string;data: UpdateDraftBillBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateBillingDraft>>, TError,{id: string;data: UpdateDraftBillBody}, TContext> => {

const mutationKey = ['updateBillingDraft'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateBillingDraft>>, {id: string;data: UpdateDraftBillBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateBillingDraft(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateBillingDraftMutationResult = NonNullable<Awaited<ReturnType<typeof updateBillingDraft>>>
    export type UpdateBillingDraftMutationBody = UpdateDraftBillBody
    export type UpdateBillingDraftMutationError = ErrorResponse

    /**
 * @summary Edit line snapshots on a draft bill with version check
 */
export const useUpdateBillingDraft = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateBillingDraft>>, TError,{id: string;data: UpdateDraftBillBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateBillingDraft>>,
        TError,
        {id: string;data: UpdateDraftBillBody},
        TContext
      > => {

      const mutationOptions = getUpdateBillingDraftMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Review a draft after resolving missing tariff or meter data
 */
export const reviewBillingDraft = (
    id: string,
    billVersionBody: BillVersionBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillResponse>(
      {url: `/api/v1/bills/${id}/review`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: billVersionBody, signal
    },
      );
    }
  


export const getReviewBillingDraftMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewBillingDraft>>, TError,{id: string;data: BillVersionBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reviewBillingDraft>>, TError,{id: string;data: BillVersionBody}, TContext> => {

const mutationKey = ['reviewBillingDraft'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reviewBillingDraft>>, {id: string;data: BillVersionBody}> = (props) => {
          const {id,data} = props ?? {};

          return  reviewBillingDraft(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReviewBillingDraftMutationResult = NonNullable<Awaited<ReturnType<typeof reviewBillingDraft>>>
    export type ReviewBillingDraftMutationBody = BillVersionBody
    export type ReviewBillingDraftMutationError = ErrorResponse

    /**
 * @summary Review a draft after resolving missing tariff or meter data
 */
export const useReviewBillingDraft = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewBillingDraft>>, TError,{id: string;data: BillVersionBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reviewBillingDraft>>,
        TError,
        {id: string;data: BillVersionBody},
        TContext
      > => {

      const mutationOptions = getReviewBillingDraftMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Issue an immutable rental statement and finalize the bill
 */
export const issueBillingBill = (
    id: string,
    billVersionBody: BillVersionBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillResponse>(
      {url: `/api/v1/bills/${id}/issue`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: billVersionBody, signal
    },
      );
    }
  


export const getIssueBillingBillMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof issueBillingBill>>, TError,{id: string;data: BillVersionBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof issueBillingBill>>, TError,{id: string;data: BillVersionBody}, TContext> => {

const mutationKey = ['issueBillingBill'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof issueBillingBill>>, {id: string;data: BillVersionBody}> = (props) => {
          const {id,data} = props ?? {};

          return  issueBillingBill(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type IssueBillingBillMutationResult = NonNullable<Awaited<ReturnType<typeof issueBillingBill>>>
    export type IssueBillingBillMutationBody = BillVersionBody
    export type IssueBillingBillMutationError = ErrorResponse

    /**
 * @summary Issue an immutable rental statement and finalize the bill
 */
export const useIssueBillingBill = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof issueBillingBill>>, TError,{id: string;data: BillVersionBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof issueBillingBill>>,
        TError,
        {id: string;data: BillVersionBody},
        TContext
      > => {

      const mutationOptions = getIssueBillingBillMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Create a replacement internal statement after the previous one was voided
 */
export const reissueBillingStatement = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillResponse>(
      {url: `/api/v1/bills/${id}/invoices`, method: 'POST', signal
    },
      );
    }
  


export const getReissueBillingStatementMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reissueBillingStatement>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reissueBillingStatement>>, TError,{id: string}, TContext> => {

const mutationKey = ['reissueBillingStatement'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reissueBillingStatement>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  reissueBillingStatement(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReissueBillingStatementMutationResult = NonNullable<Awaited<ReturnType<typeof reissueBillingStatement>>>
    
    export type ReissueBillingStatementMutationError = ErrorResponse

    /**
 * @summary Create a replacement internal statement after the previous one was voided
 */
export const useReissueBillingStatement = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reissueBillingStatement>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reissueBillingStatement>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getReissueBillingStatementMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Report tenant payment as pending or record a receipt as owner/staff
 */
export const createBillingPayment = (
    id: string,
    createBillingPaymentBody: CreateBillingPaymentBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillingPaymentResponse>(
      {url: `/api/v1/bills/${id}/payments`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: createBillingPaymentBody, signal
    },
      );
    }
  


export const getCreateBillingPaymentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createBillingPayment>>, TError,{id: string;data: CreateBillingPaymentBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createBillingPayment>>, TError,{id: string;data: CreateBillingPaymentBody}, TContext> => {

const mutationKey = ['createBillingPayment'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createBillingPayment>>, {id: string;data: CreateBillingPaymentBody}> = (props) => {
          const {id,data} = props ?? {};

          return  createBillingPayment(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateBillingPaymentMutationResult = NonNullable<Awaited<ReturnType<typeof createBillingPayment>>>
    export type CreateBillingPaymentMutationBody = CreateBillingPaymentBody
    export type CreateBillingPaymentMutationError = ErrorResponse

    /**
 * @summary Report tenant payment as pending or record a receipt as owner/staff
 */
export const useCreateBillingPayment = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createBillingPayment>>, TError,{id: string;data: CreateBillingPaymentBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createBillingPayment>>,
        TError,
        {id: string;data: CreateBillingPaymentBody},
        TContext
      > => {

      const mutationOptions = getCreateBillingPaymentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Confirm receipt after bank/cash verification
 */
export const confirmBillingPayment = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillingPaymentResponse>(
      {url: `/api/v1/payments/${id}/confirm`, method: 'POST', signal
    },
      );
    }
  


export const getConfirmBillingPaymentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmBillingPayment>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof confirmBillingPayment>>, TError,{id: string}, TContext> => {

const mutationKey = ['confirmBillingPayment'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof confirmBillingPayment>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  confirmBillingPayment(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ConfirmBillingPaymentMutationResult = NonNullable<Awaited<ReturnType<typeof confirmBillingPayment>>>
    
    export type ConfirmBillingPaymentMutationError = ErrorResponse

    /**
 * @summary Confirm receipt after bank/cash verification
 */
export const useConfirmBillingPayment = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmBillingPayment>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof confirmBillingPayment>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getConfirmBillingPaymentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Reject a pending tenant payment report with an audited reason
 */
export const rejectBillingPayment = (
    id: string,
    rejectBillingPaymentBody: RejectBillingPaymentBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillingPaymentResponse>(
      {url: `/api/v1/payments/${id}/reject`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: rejectBillingPaymentBody, signal
    },
      );
    }
  


export const getRejectBillingPaymentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof rejectBillingPayment>>, TError,{id: string;data: RejectBillingPaymentBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof rejectBillingPayment>>, TError,{id: string;data: RejectBillingPaymentBody}, TContext> => {

const mutationKey = ['rejectBillingPayment'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof rejectBillingPayment>>, {id: string;data: RejectBillingPaymentBody}> = (props) => {
          const {id,data} = props ?? {};

          return  rejectBillingPayment(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RejectBillingPaymentMutationResult = NonNullable<Awaited<ReturnType<typeof rejectBillingPayment>>>
    export type RejectBillingPaymentMutationBody = RejectBillingPaymentBody
    export type RejectBillingPaymentMutationError = ErrorResponse

    /**
 * @summary Reject a pending tenant payment report with an audited reason
 */
export const useRejectBillingPayment = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof rejectBillingPayment>>, TError,{id: string;data: RejectBillingPaymentBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof rejectBillingPayment>>,
        TError,
        {id: string;data: RejectBillingPaymentBody},
        TContext
      > => {

      const mutationOptions = getRejectBillingPaymentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Void an unpaid internal rent statement with a reason
 */
export const voidBillingStatement = (
    id: string,
    voidInvoiceBody: VoidInvoiceBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<InvoiceResponse>(
      {url: `/api/v1/invoices/${id}/void`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: voidInvoiceBody, signal
    },
      );
    }
  


export const getVoidBillingStatementMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof voidBillingStatement>>, TError,{id: string;data: VoidInvoiceBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof voidBillingStatement>>, TError,{id: string;data: VoidInvoiceBody}, TContext> => {

const mutationKey = ['voidBillingStatement'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof voidBillingStatement>>, {id: string;data: VoidInvoiceBody}> = (props) => {
          const {id,data} = props ?? {};

          return  voidBillingStatement(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type VoidBillingStatementMutationResult = NonNullable<Awaited<ReturnType<typeof voidBillingStatement>>>
    export type VoidBillingStatementMutationBody = VoidInvoiceBody
    export type VoidBillingStatementMutationError = ErrorResponse

    /**
 * @summary Void an unpaid internal rent statement with a reason
 */
export const useVoidBillingStatement = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof voidBillingStatement>>, TError,{id: string;data: VoidInvoiceBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof voidBillingStatement>>,
        TError,
        {id: string;data: VoidInvoiceBody},
        TContext
      > => {

      const mutationOptions = getVoidBillingStatementMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get scoped utility tariffs, due day and payment destination
 */
export const getPropertyBillingSettings = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillingSettingsResponse>(
      {url: `/api/v1/properties/${id}/billing-settings`, method: 'GET', signal
    },
      );
    }
  



export const getGetPropertyBillingSettingsQueryKey = (id?: string,) => {
    return [
    `/api/v1/properties/${id}/billing-settings`
    ] as const;
    }

    
export const getGetPropertyBillingSettingsQueryOptions = <TData = Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPropertyBillingSettingsQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPropertyBillingSettings>>> = ({ signal }) => getPropertyBillingSettings(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPropertyBillingSettingsQueryResult = NonNullable<Awaited<ReturnType<typeof getPropertyBillingSettings>>>
export type GetPropertyBillingSettingsQueryError = ErrorResponse


export function useGetPropertyBillingSettings<TData = Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyBillingSettings>>,
          TError,
          Awaited<ReturnType<typeof getPropertyBillingSettings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyBillingSettings<TData = Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyBillingSettings>>,
          TError,
          Awaited<ReturnType<typeof getPropertyBillingSettings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyBillingSettings<TData = Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get scoped utility tariffs, due day and payment destination
 */

export function useGetPropertyBillingSettings<TData = Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBillingSettings>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPropertyBillingSettingsQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Configure property tariffs and optional bank transfer details
 */
export const updatePropertyBillingSettings = (
    id: string,
    billingSettingsBody: BillingSettingsBody,
 ) => {
      
      
      return mainInstance<BillingSettingsResponse>(
      {url: `/api/v1/properties/${id}/billing-settings`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: billingSettingsBody
    },
      );
    }
  


export const getUpdatePropertyBillingSettingsMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updatePropertyBillingSettings>>, TError,{id: string;data: BillingSettingsBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updatePropertyBillingSettings>>, TError,{id: string;data: BillingSettingsBody}, TContext> => {

const mutationKey = ['updatePropertyBillingSettings'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updatePropertyBillingSettings>>, {id: string;data: BillingSettingsBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updatePropertyBillingSettings(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdatePropertyBillingSettingsMutationResult = NonNullable<Awaited<ReturnType<typeof updatePropertyBillingSettings>>>
    export type UpdatePropertyBillingSettingsMutationBody = BillingSettingsBody
    export type UpdatePropertyBillingSettingsMutationError = ErrorResponse

    /**
 * @summary Configure property tariffs and optional bank transfer details
 */
export const useUpdatePropertyBillingSettings = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updatePropertyBillingSettings>>, TError,{id: string;data: BillingSettingsBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updatePropertyBillingSettings>>,
        TError,
        {id: string;data: BillingSettingsBody},
        TContext
      > => {

      const mutationOptions = getUpdatePropertyBillingSettingsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    