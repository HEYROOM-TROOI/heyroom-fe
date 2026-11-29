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
  ContractCancelBody,
  ContractCreateBody,
  ContractEventsResponse,
  ContractExecutionBody,
  ContractListResponse,
  ContractRenewBody,
  ContractResponse,
  ContractReviewBody,
  ContractSubmitBody,
  ContractTerminationBody,
  ContractUpdateBody,
  ContractVersionBody,
  ErrorResponse,
  GetContractsParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List contracts in the caller scope
 */
export const getContracts = (
    params?: GetContractsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractListResponse>(
      {url: `/api/v1/contracts`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetContractsQueryKey = (params?: GetContractsParams,) => {
    return [
    `/api/v1/contracts`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetContractsQueryOptions = <TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(params?: GetContractsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContractsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContracts>>> = ({ signal }) => getContracts(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContractsQueryResult = NonNullable<Awaited<ReturnType<typeof getContracts>>>
export type GetContractsQueryError = ErrorResponse


export function useGetContracts<TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(
 params: undefined |  GetContractsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContracts>>,
          TError,
          Awaited<ReturnType<typeof getContracts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContracts<TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(
 params?: GetContractsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContracts>>,
          TError,
          Awaited<ReturnType<typeof getContracts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContracts<TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(
 params?: GetContractsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List contracts in the caller scope
 */

export function useGetContracts<TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(
 params?: GetContractsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContractsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create a contract draft
 */
export const createContractDraft = (
    contractCreateBody: ContractCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractCreateBody, signal
    },
      );
    }
  


export const getCreateContractDraftMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContractDraft>>, TError,{data: ContractCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createContractDraft>>, TError,{data: ContractCreateBody}, TContext> => {

const mutationKey = ['createContractDraft'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createContractDraft>>, {data: ContractCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createContractDraft(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateContractDraftMutationResult = NonNullable<Awaited<ReturnType<typeof createContractDraft>>>
    export type CreateContractDraftMutationBody = ContractCreateBody
    export type CreateContractDraftMutationError = ErrorResponse

    /**
 * @summary Create a contract draft
 */
export const useCreateContractDraft = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContractDraft>>, TError,{data: ContractCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createContractDraft>>,
        TError,
        {data: ContractCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateContractDraftMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get a scoped contract
 */
export const getContractById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetContractByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/contracts/${id}`
    ] as const;
    }

    
export const getGetContractByIdQueryOptions = <TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContractByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContractById>>> = ({ signal }) => getContractById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContractByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getContractById>>>
export type GetContractByIdQueryError = ErrorResponse


export function useGetContractById<TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractById>>,
          TError,
          Awaited<ReturnType<typeof getContractById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractById<TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractById>>,
          TError,
          Awaited<ReturnType<typeof getContractById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractById<TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get a scoped contract
 */

export function useGetContractById<TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContractByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update a draft with optimistic version check
 */
export const updateContractDraft = (
    id: string,
    contractUpdateBody: ContractUpdateBody,
 ) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: contractUpdateBody
    },
      );
    }
  


export const getUpdateContractDraftMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContractDraft>>, TError,{id: string;data: ContractUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateContractDraft>>, TError,{id: string;data: ContractUpdateBody}, TContext> => {

const mutationKey = ['updateContractDraft'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateContractDraft>>, {id: string;data: ContractUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateContractDraft(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateContractDraftMutationResult = NonNullable<Awaited<ReturnType<typeof updateContractDraft>>>
    export type UpdateContractDraftMutationBody = ContractUpdateBody
    export type UpdateContractDraftMutationError = ErrorResponse

    /**
 * @summary Update a draft with optimistic version check
 */
export const useUpdateContractDraft = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContractDraft>>, TError,{id: string;data: ContractUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateContractDraft>>,
        TError,
        {id: string;data: ContractUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateContractDraftMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Freeze contract terms and hand off the paper draft for signing (PAPER_SCAN only)
 */
export const submitContractForSignature = (
    id: string,
    contractSubmitBody: ContractSubmitBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}/submit`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractSubmitBody, signal
    },
      );
    }
  


export const getSubmitContractForSignatureMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitContractForSignature>>, TError,{id: string;data: ContractSubmitBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof submitContractForSignature>>, TError,{id: string;data: ContractSubmitBody}, TContext> => {

const mutationKey = ['submitContractForSignature'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof submitContractForSignature>>, {id: string;data: ContractSubmitBody}> = (props) => {
          const {id,data} = props ?? {};

          return  submitContractForSignature(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type SubmitContractForSignatureMutationResult = NonNullable<Awaited<ReturnType<typeof submitContractForSignature>>>
    export type SubmitContractForSignatureMutationBody = ContractSubmitBody
    export type SubmitContractForSignatureMutationError = ErrorResponse

    /**
 * @summary Freeze contract terms and hand off the paper draft for signing (PAPER_SCAN only)
 */
export const useSubmitContractForSignature = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitContractForSignature>>, TError,{id: string;data: ContractSubmitBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof submitContractForSignature>>,
        TError,
        {id: string;data: ContractSubmitBody},
        TContext
      > => {

      const mutationOptions = getSubmitContractForSignatureMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Record a completed paper or external e-sign document
 */
export const recordContractExecution = (
    id: string,
    contractExecutionBody: ContractExecutionBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}/execution`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractExecutionBody, signal
    },
      );
    }
  


export const getRecordContractExecutionMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof recordContractExecution>>, TError,{id: string;data: ContractExecutionBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof recordContractExecution>>, TError,{id: string;data: ContractExecutionBody}, TContext> => {

const mutationKey = ['recordContractExecution'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof recordContractExecution>>, {id: string;data: ContractExecutionBody}> = (props) => {
          const {id,data} = props ?? {};

          return  recordContractExecution(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RecordContractExecutionMutationResult = NonNullable<Awaited<ReturnType<typeof recordContractExecution>>>
    export type RecordContractExecutionMutationBody = ContractExecutionBody
    export type RecordContractExecutionMutationError = ErrorResponse

    /**
 * @summary Record a completed paper or external e-sign document
 */
export const useRecordContractExecution = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof recordContractExecution>>, TError,{id: string;data: ContractExecutionBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof recordContractExecution>>,
        TError,
        {id: string;data: ContractExecutionBody},
        TContext
      > => {

      const mutationOptions = getRecordContractExecutionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Cancel a draft, a pending-signature contract, or a signed paper contract before its start date
 */
export const cancelContractBeforeExecution = (
    id: string,
    contractCancelBody: ContractCancelBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}/cancel`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractCancelBody, signal
    },
      );
    }
  


export const getCancelContractBeforeExecutionMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelContractBeforeExecution>>, TError,{id: string;data: ContractCancelBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof cancelContractBeforeExecution>>, TError,{id: string;data: ContractCancelBody}, TContext> => {

const mutationKey = ['cancelContractBeforeExecution'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof cancelContractBeforeExecution>>, {id: string;data: ContractCancelBody}> = (props) => {
          const {id,data} = props ?? {};

          return  cancelContractBeforeExecution(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CancelContractBeforeExecutionMutationResult = NonNullable<Awaited<ReturnType<typeof cancelContractBeforeExecution>>>
    export type CancelContractBeforeExecutionMutationBody = ContractCancelBody
    export type CancelContractBeforeExecutionMutationError = ErrorResponse

    /**
 * @summary Cancel a draft, a pending-signature contract, or a signed paper contract before its start date
 */
export const useCancelContractBeforeExecution = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelContractBeforeExecution>>, TError,{id: string;data: ContractCancelBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof cancelContractBeforeExecution>>,
        TError,
        {id: string;data: ContractCancelBody},
        TContext
      > => {

      const mutationOptions = getCancelContractBeforeExecutionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Acknowledge or decline the frozen contract terms before signature
 */
export const reviewContractTerms = (
    id: string,
    contractReviewBody: ContractReviewBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}/review`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractReviewBody, signal
    },
      );
    }
  


export const getReviewContractTermsMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewContractTerms>>, TError,{id: string;data: ContractReviewBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reviewContractTerms>>, TError,{id: string;data: ContractReviewBody}, TContext> => {

const mutationKey = ['reviewContractTerms'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reviewContractTerms>>, {id: string;data: ContractReviewBody}> = (props) => {
          const {id,data} = props ?? {};

          return  reviewContractTerms(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReviewContractTermsMutationResult = NonNullable<Awaited<ReturnType<typeof reviewContractTerms>>>
    export type ReviewContractTermsMutationBody = ContractReviewBody
    export type ReviewContractTermsMutationError = ErrorResponse

    /**
 * @summary Acknowledge or decline the frozen contract terms before signature
 */
export const useReviewContractTerms = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewContractTerms>>, TError,{id: string;data: ContractReviewBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reviewContractTerms>>,
        TError,
        {id: string;data: ContractReviewBody},
        TContext
      > => {

      const mutationOptions = getReviewContractTermsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Activate a signed contract on or after its start date
 */
export const activateContract = (
    id: string,
    contractVersionBody: ContractVersionBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}/activate`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractVersionBody, signal
    },
      );
    }
  


export const getActivateContractMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof activateContract>>, TError,{id: string;data: ContractVersionBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof activateContract>>, TError,{id: string;data: ContractVersionBody}, TContext> => {

const mutationKey = ['activateContract'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof activateContract>>, {id: string;data: ContractVersionBody}> = (props) => {
          const {id,data} = props ?? {};

          return  activateContract(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ActivateContractMutationResult = NonNullable<Awaited<ReturnType<typeof activateContract>>>
    export type ActivateContractMutationBody = ContractVersionBody
    export type ActivateContractMutationError = ErrorResponse

    /**
 * @summary Activate a signed contract on or after its start date
 */
export const useActivateContract = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof activateContract>>, TError,{id: string;data: ContractVersionBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof activateContract>>,
        TError,
        {id: string;data: ContractVersionBody},
        TContext
      > => {

      const mutationOptions = getActivateContractMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Terminate an active contract with a reason
 */
export const terminateContract = (
    id: string,
    contractTerminationBody: ContractTerminationBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}/terminate`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractTerminationBody, signal
    },
      );
    }
  


export const getTerminateContractMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof terminateContract>>, TError,{id: string;data: ContractTerminationBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof terminateContract>>, TError,{id: string;data: ContractTerminationBody}, TContext> => {

const mutationKey = ['terminateContract'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof terminateContract>>, {id: string;data: ContractTerminationBody}> = (props) => {
          const {id,data} = props ?? {};

          return  terminateContract(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type TerminateContractMutationResult = NonNullable<Awaited<ReturnType<typeof terminateContract>>>
    export type TerminateContractMutationBody = ContractTerminationBody
    export type TerminateContractMutationError = ErrorResponse

    /**
 * @summary Terminate an active contract with a reason
 */
export const useTerminateContract = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof terminateContract>>, TError,{id: string;data: ContractTerminationBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof terminateContract>>,
        TError,
        {id: string;data: ContractTerminationBody},
        TContext
      > => {

      const mutationOptions = getTerminateContractMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Mark a contract ended after its agreed expiry date
 */
export const endExpiredContract = (
    id: string,
    contractVersionBody: ContractVersionBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}/end`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractVersionBody, signal
    },
      );
    }
  


export const getEndExpiredContractMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof endExpiredContract>>, TError,{id: string;data: ContractVersionBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof endExpiredContract>>, TError,{id: string;data: ContractVersionBody}, TContext> => {

const mutationKey = ['endExpiredContract'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof endExpiredContract>>, {id: string;data: ContractVersionBody}> = (props) => {
          const {id,data} = props ?? {};

          return  endExpiredContract(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type EndExpiredContractMutationResult = NonNullable<Awaited<ReturnType<typeof endExpiredContract>>>
    export type EndExpiredContractMutationBody = ContractVersionBody
    export type EndExpiredContractMutationError = ErrorResponse

    /**
 * @summary Mark a contract ended after its agreed expiry date
 */
export const useEndExpiredContract = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof endExpiredContract>>, TError,{id: string;data: ContractVersionBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof endExpiredContract>>,
        TError,
        {id: string;data: ContractVersionBody},
        TContext
      > => {

      const mutationOptions = getEndExpiredContractMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Create a new draft based on an existing contract
 */
export const renewContract = (
    id: string,
    contractRenewBody: ContractRenewBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}/renew`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractRenewBody, signal
    },
      );
    }
  


export const getRenewContractMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof renewContract>>, TError,{id: string;data: ContractRenewBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof renewContract>>, TError,{id: string;data: ContractRenewBody}, TContext> => {

const mutationKey = ['renewContract'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof renewContract>>, {id: string;data: ContractRenewBody}> = (props) => {
          const {id,data} = props ?? {};

          return  renewContract(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RenewContractMutationResult = NonNullable<Awaited<ReturnType<typeof renewContract>>>
    export type RenewContractMutationBody = ContractRenewBody
    export type RenewContractMutationError = ErrorResponse

    /**
 * @summary Create a new draft based on an existing contract
 */
export const useRenewContract = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof renewContract>>, TError,{id: string;data: ContractRenewBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof renewContract>>,
        TError,
        {id: string;data: ContractRenewBody},
        TContext
      > => {

      const mutationOptions = getRenewContractMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Read an immutable contract lifecycle timeline
 */
export const getContractTimeline = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractEventsResponse>(
      {url: `/api/v1/contracts/${id}/timeline`, method: 'GET', signal
    },
      );
    }
  



export const getGetContractTimelineQueryKey = (id?: string,) => {
    return [
    `/api/v1/contracts/${id}/timeline`
    ] as const;
    }

    
export const getGetContractTimelineQueryOptions = <TData = Awaited<ReturnType<typeof getContractTimeline>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTimeline>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContractTimelineQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContractTimeline>>> = ({ signal }) => getContractTimeline(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContractTimeline>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContractTimelineQueryResult = NonNullable<Awaited<ReturnType<typeof getContractTimeline>>>
export type GetContractTimelineQueryError = ErrorResponse


export function useGetContractTimeline<TData = Awaited<ReturnType<typeof getContractTimeline>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTimeline>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractTimeline>>,
          TError,
          Awaited<ReturnType<typeof getContractTimeline>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractTimeline<TData = Awaited<ReturnType<typeof getContractTimeline>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTimeline>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractTimeline>>,
          TError,
          Awaited<ReturnType<typeof getContractTimeline>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractTimeline<TData = Awaited<ReturnType<typeof getContractTimeline>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTimeline>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Read an immutable contract lifecycle timeline
 */

export function useGetContractTimeline<TData = Awaited<ReturnType<typeof getContractTimeline>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTimeline>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContractTimelineQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




