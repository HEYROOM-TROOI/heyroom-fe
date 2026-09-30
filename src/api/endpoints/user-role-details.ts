/* eslint-disable */
import {
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  GetUserRoleDetailsParams,
  UserRoleDetailListResponse,
  UserRoleDetailResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all user role details
 */
export const getUserRoleDetails = (
    params?: GetUserRoleDetailsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserRoleDetailListResponse>(
      {url: `/api/v1/user-role-details`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetUserRoleDetailsQueryKey = (params?: GetUserRoleDetailsParams,) => {
    return [
    `/api/v1/user-role-details`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetUserRoleDetailsQueryOptions = <TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(params?: GetUserRoleDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserRoleDetailsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserRoleDetails>>> = ({ signal }) => getUserRoleDetails(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserRoleDetailsQueryResult = NonNullable<Awaited<ReturnType<typeof getUserRoleDetails>>>
export type GetUserRoleDetailsQueryError = void


export function useGetUserRoleDetails<TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(
 params: undefined |  GetUserRoleDetailsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleDetails>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleDetails>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleDetails<TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(
 params?: GetUserRoleDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleDetails>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleDetails>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleDetails<TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(
 params?: GetUserRoleDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all user role details
 */

export function useGetUserRoleDetails<TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(
 params?: GetUserRoleDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserRoleDetailsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Get user role detail by ID
 */
export const getUserRoleDetailById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserRoleDetailResponse>(
      {url: `/api/v1/user-role-details/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetUserRoleDetailByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/user-role-details/${id}`
    ] as const;
    }

    
export const getGetUserRoleDetailByIdQueryOptions = <TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserRoleDetailByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserRoleDetailById>>> = ({ signal }) => getUserRoleDetailById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserRoleDetailByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getUserRoleDetailById>>>
export type GetUserRoleDetailByIdQueryError = void


export function useGetUserRoleDetailById<TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleDetailById>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleDetailById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleDetailById<TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleDetailById>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleDetailById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleDetailById<TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get user role detail by ID
 */

export function useGetUserRoleDetailById<TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserRoleDetailByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




