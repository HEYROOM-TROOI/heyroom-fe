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
  DebtReminderPolicyCreateBody,
  DebtReminderPolicyListResponse,
  DebtReminderPolicyResponse,
  DebtReminderPolicyUpdateBody,
  DeleteDebtReminderPolicy200,
  GetDebtReminderPoliciesParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get debt reminder policies
 */
export const getDebtReminderPolicies = (
    params?: GetDebtReminderPoliciesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<DebtReminderPolicyListResponse>(
      {url: `/api/v1/debt-reminder-policies`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetDebtReminderPoliciesQueryKey = (params?: GetDebtReminderPoliciesParams,) => {
    return [
    `/api/v1/debt-reminder-policies`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetDebtReminderPoliciesQueryOptions = <TData = Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError = void>(params?: GetDebtReminderPoliciesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetDebtReminderPoliciesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getDebtReminderPolicies>>> = ({ signal }) => getDebtReminderPolicies(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetDebtReminderPoliciesQueryResult = NonNullable<Awaited<ReturnType<typeof getDebtReminderPolicies>>>
export type GetDebtReminderPoliciesQueryError = void


export function useGetDebtReminderPolicies<TData = Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError = void>(
 params: undefined |  GetDebtReminderPoliciesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getDebtReminderPolicies>>,
          TError,
          Awaited<ReturnType<typeof getDebtReminderPolicies>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetDebtReminderPolicies<TData = Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError = void>(
 params?: GetDebtReminderPoliciesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getDebtReminderPolicies>>,
          TError,
          Awaited<ReturnType<typeof getDebtReminderPolicies>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetDebtReminderPolicies<TData = Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError = void>(
 params?: GetDebtReminderPoliciesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get debt reminder policies
 */

export function useGetDebtReminderPolicies<TData = Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError = void>(
 params?: GetDebtReminderPoliciesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicies>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetDebtReminderPoliciesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create a debt reminder policy
 */
export const createDebtReminderPolicy = (
    debtReminderPolicyCreateBody: DebtReminderPolicyCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<DebtReminderPolicyResponse>(
      {url: `/api/v1/debt-reminder-policies`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: debtReminderPolicyCreateBody, signal
    },
      );
    }
  


export const getCreateDebtReminderPolicyMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createDebtReminderPolicy>>, TError,{data: DebtReminderPolicyCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createDebtReminderPolicy>>, TError,{data: DebtReminderPolicyCreateBody}, TContext> => {

const mutationKey = ['createDebtReminderPolicy'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createDebtReminderPolicy>>, {data: DebtReminderPolicyCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createDebtReminderPolicy(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateDebtReminderPolicyMutationResult = NonNullable<Awaited<ReturnType<typeof createDebtReminderPolicy>>>
    export type CreateDebtReminderPolicyMutationBody = DebtReminderPolicyCreateBody
    export type CreateDebtReminderPolicyMutationError = void

    /**
 * @summary Create a debt reminder policy
 */
export const useCreateDebtReminderPolicy = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createDebtReminderPolicy>>, TError,{data: DebtReminderPolicyCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createDebtReminderPolicy>>,
        TError,
        {data: DebtReminderPolicyCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateDebtReminderPolicyMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get debt reminder policy detail
 */
export const getDebtReminderPolicyById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<DebtReminderPolicyResponse>(
      {url: `/api/v1/debt-reminder-policies/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetDebtReminderPolicyByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/debt-reminder-policies/${id}`
    ] as const;
    }

    
export const getGetDebtReminderPolicyByIdQueryOptions = <TData = Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetDebtReminderPolicyByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getDebtReminderPolicyById>>> = ({ signal }) => getDebtReminderPolicyById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetDebtReminderPolicyByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getDebtReminderPolicyById>>>
export type GetDebtReminderPolicyByIdQueryError = void


export function useGetDebtReminderPolicyById<TData = Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getDebtReminderPolicyById>>,
          TError,
          Awaited<ReturnType<typeof getDebtReminderPolicyById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetDebtReminderPolicyById<TData = Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getDebtReminderPolicyById>>,
          TError,
          Awaited<ReturnType<typeof getDebtReminderPolicyById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetDebtReminderPolicyById<TData = Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get debt reminder policy detail
 */

export function useGetDebtReminderPolicyById<TData = Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDebtReminderPolicyById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetDebtReminderPolicyByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update a debt reminder policy
 */
export const updateDebtReminderPolicy = (
    id: string,
    debtReminderPolicyUpdateBody: DebtReminderPolicyUpdateBody,
 ) => {
      
      
      return mainInstance<DebtReminderPolicyResponse>(
      {url: `/api/v1/debt-reminder-policies/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: debtReminderPolicyUpdateBody
    },
      );
    }
  


export const getUpdateDebtReminderPolicyMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateDebtReminderPolicy>>, TError,{id: string;data: DebtReminderPolicyUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateDebtReminderPolicy>>, TError,{id: string;data: DebtReminderPolicyUpdateBody}, TContext> => {

const mutationKey = ['updateDebtReminderPolicy'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateDebtReminderPolicy>>, {id: string;data: DebtReminderPolicyUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateDebtReminderPolicy(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateDebtReminderPolicyMutationResult = NonNullable<Awaited<ReturnType<typeof updateDebtReminderPolicy>>>
    export type UpdateDebtReminderPolicyMutationBody = DebtReminderPolicyUpdateBody
    export type UpdateDebtReminderPolicyMutationError = void

    /**
 * @summary Update a debt reminder policy
 */
export const useUpdateDebtReminderPolicy = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateDebtReminderPolicy>>, TError,{id: string;data: DebtReminderPolicyUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateDebtReminderPolicy>>,
        TError,
        {id: string;data: DebtReminderPolicyUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateDebtReminderPolicyMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete a debt reminder policy
 */
export const deleteDebtReminderPolicy = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteDebtReminderPolicy200>(
      {url: `/api/v1/debt-reminder-policies/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteDebtReminderPolicyMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteDebtReminderPolicy>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteDebtReminderPolicy>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteDebtReminderPolicy'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteDebtReminderPolicy>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteDebtReminderPolicy(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteDebtReminderPolicyMutationResult = NonNullable<Awaited<ReturnType<typeof deleteDebtReminderPolicy>>>
    
    export type DeleteDebtReminderPolicyMutationError = void

    /**
 * @summary Delete a debt reminder policy
 */
export const useDeleteDebtReminderPolicy = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteDebtReminderPolicy>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteDebtReminderPolicy>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteDebtReminderPolicyMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    