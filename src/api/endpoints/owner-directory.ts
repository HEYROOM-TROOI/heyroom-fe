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
  ErrorResponse,
  GetOwnerDirectoryParams,
  OwnerDirectoryListResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List approved owner accounts with property counts (admin only)
 */
export const getOwnerDirectory = (
    params?: GetOwnerDirectoryParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<OwnerDirectoryListResponse>(
      {url: `/api/v1/owners`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetOwnerDirectoryQueryKey = (params?: GetOwnerDirectoryParams,) => {
    return [
    `/api/v1/owners`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetOwnerDirectoryQueryOptions = <TData = Awaited<ReturnType<typeof getOwnerDirectory>>, TError = ErrorResponse>(params?: GetOwnerDirectoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDirectory>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetOwnerDirectoryQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getOwnerDirectory>>> = ({ signal }) => getOwnerDirectory(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getOwnerDirectory>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetOwnerDirectoryQueryResult = NonNullable<Awaited<ReturnType<typeof getOwnerDirectory>>>
export type GetOwnerDirectoryQueryError = ErrorResponse


export function useGetOwnerDirectory<TData = Awaited<ReturnType<typeof getOwnerDirectory>>, TError = ErrorResponse>(
 params: undefined |  GetOwnerDirectoryParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDirectory>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getOwnerDirectory>>,
          TError,
          Awaited<ReturnType<typeof getOwnerDirectory>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetOwnerDirectory<TData = Awaited<ReturnType<typeof getOwnerDirectory>>, TError = ErrorResponse>(
 params?: GetOwnerDirectoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDirectory>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getOwnerDirectory>>,
          TError,
          Awaited<ReturnType<typeof getOwnerDirectory>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetOwnerDirectory<TData = Awaited<ReturnType<typeof getOwnerDirectory>>, TError = ErrorResponse>(
 params?: GetOwnerDirectoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDirectory>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List approved owner accounts with property counts (admin only)
 */

export function useGetOwnerDirectory<TData = Awaited<ReturnType<typeof getOwnerDirectory>>, TError = ErrorResponse>(
 params?: GetOwnerDirectoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDirectory>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetOwnerDirectoryQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




