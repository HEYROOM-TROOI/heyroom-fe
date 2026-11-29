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
  AdminDashboardResponse,
  ErrorResponse,
  GetAdminDashboardParams,
  GetDashboardStatusConflictsParams,
  GetOwnerDashboardParams,
  OwnerDashboardResponse,
  StatusConflictsResponse,
  TenantDashboardResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get owner portfolio occupancy and billing summary in the authenticated owner scope
 */
export const getOwnerDashboard = (
    params?: GetOwnerDashboardParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<OwnerDashboardResponse>(
      {url: `/api/v1/dashboard/owner`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetOwnerDashboardQueryKey = (params?: GetOwnerDashboardParams,) => {
    return [
    `/api/v1/dashboard/owner`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetOwnerDashboardQueryOptions = <TData = Awaited<ReturnType<typeof getOwnerDashboard>>, TError = ErrorResponse>(params?: GetOwnerDashboardParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDashboard>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetOwnerDashboardQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getOwnerDashboard>>> = ({ signal }) => getOwnerDashboard(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getOwnerDashboard>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetOwnerDashboardQueryResult = NonNullable<Awaited<ReturnType<typeof getOwnerDashboard>>>
export type GetOwnerDashboardQueryError = ErrorResponse


export function useGetOwnerDashboard<TData = Awaited<ReturnType<typeof getOwnerDashboard>>, TError = ErrorResponse>(
 params: undefined |  GetOwnerDashboardParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDashboard>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getOwnerDashboard>>,
          TError,
          Awaited<ReturnType<typeof getOwnerDashboard>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetOwnerDashboard<TData = Awaited<ReturnType<typeof getOwnerDashboard>>, TError = ErrorResponse>(
 params?: GetOwnerDashboardParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDashboard>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getOwnerDashboard>>,
          TError,
          Awaited<ReturnType<typeof getOwnerDashboard>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetOwnerDashboard<TData = Awaited<ReturnType<typeof getOwnerDashboard>>, TError = ErrorResponse>(
 params?: GetOwnerDashboardParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDashboard>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get owner portfolio occupancy and billing summary in the authenticated owner scope
 */

export function useGetOwnerDashboard<TData = Awaited<ReturnType<typeof getOwnerDashboard>>, TError = ErrorResponse>(
 params?: GetOwnerDashboardParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerDashboard>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetOwnerDashboardQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Get platform dashboard totals and operational billing context
 */
export const getAdminDashboard = (
    params?: GetAdminDashboardParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AdminDashboardResponse>(
      {url: `/api/v1/dashboard/admin`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetAdminDashboardQueryKey = (params?: GetAdminDashboardParams,) => {
    return [
    `/api/v1/dashboard/admin`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetAdminDashboardQueryOptions = <TData = Awaited<ReturnType<typeof getAdminDashboard>>, TError = ErrorResponse>(params?: GetAdminDashboardParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminDashboard>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAdminDashboardQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAdminDashboard>>> = ({ signal }) => getAdminDashboard(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAdminDashboard>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAdminDashboardQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminDashboard>>>
export type GetAdminDashboardQueryError = ErrorResponse


export function useGetAdminDashboard<TData = Awaited<ReturnType<typeof getAdminDashboard>>, TError = ErrorResponse>(
 params: undefined |  GetAdminDashboardParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminDashboard>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminDashboard>>,
          TError,
          Awaited<ReturnType<typeof getAdminDashboard>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAdminDashboard<TData = Awaited<ReturnType<typeof getAdminDashboard>>, TError = ErrorResponse>(
 params?: GetAdminDashboardParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminDashboard>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminDashboard>>,
          TError,
          Awaited<ReturnType<typeof getAdminDashboard>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAdminDashboard<TData = Awaited<ReturnType<typeof getAdminDashboard>>, TError = ErrorResponse>(
 params?: GetAdminDashboardParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminDashboard>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get platform dashboard totals and operational billing context
 */

export function useGetAdminDashboard<TData = Awaited<ReturnType<typeof getAdminDashboard>>, TError = ErrorResponse>(
 params?: GetAdminDashboardParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminDashboard>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAdminDashboardQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary List the rooms counted in occupancy.status_conflicts for the caller scope (owner: own properties, admin: platform)
 */
export const getDashboardStatusConflicts = (
    params?: GetDashboardStatusConflictsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<StatusConflictsResponse>(
      {url: `/api/v1/dashboard/status-conflicts`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetDashboardStatusConflictsQueryKey = (params?: GetDashboardStatusConflictsParams,) => {
    return [
    `/api/v1/dashboard/status-conflicts`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetDashboardStatusConflictsQueryOptions = <TData = Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError = ErrorResponse>(params?: GetDashboardStatusConflictsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetDashboardStatusConflictsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getDashboardStatusConflicts>>> = ({ signal }) => getDashboardStatusConflicts(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetDashboardStatusConflictsQueryResult = NonNullable<Awaited<ReturnType<typeof getDashboardStatusConflicts>>>
export type GetDashboardStatusConflictsQueryError = ErrorResponse


export function useGetDashboardStatusConflicts<TData = Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError = ErrorResponse>(
 params: undefined |  GetDashboardStatusConflictsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getDashboardStatusConflicts>>,
          TError,
          Awaited<ReturnType<typeof getDashboardStatusConflicts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetDashboardStatusConflicts<TData = Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError = ErrorResponse>(
 params?: GetDashboardStatusConflictsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getDashboardStatusConflicts>>,
          TError,
          Awaited<ReturnType<typeof getDashboardStatusConflicts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetDashboardStatusConflicts<TData = Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError = ErrorResponse>(
 params?: GetDashboardStatusConflictsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List the rooms counted in occupancy.status_conflicts for the caller scope (owner: own properties, admin: platform)
 */

export function useGetDashboardStatusConflicts<TData = Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError = ErrorResponse>(
 params?: GetDashboardStatusConflictsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getDashboardStatusConflicts>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetDashboardStatusConflictsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Get the authenticated tenant contracts and issued bill snapshots
 */
export const getTenantDashboard = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<TenantDashboardResponse>(
      {url: `/api/v1/dashboard/tenant`, method: 'GET', signal
    },
      );
    }
  



export const getGetTenantDashboardQueryKey = () => {
    return [
    `/api/v1/dashboard/tenant`
    ] as const;
    }

    
export const getGetTenantDashboardQueryOptions = <TData = Awaited<ReturnType<typeof getTenantDashboard>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantDashboard>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetTenantDashboardQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getTenantDashboard>>> = ({ signal }) => getTenantDashboard(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getTenantDashboard>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetTenantDashboardQueryResult = NonNullable<Awaited<ReturnType<typeof getTenantDashboard>>>
export type GetTenantDashboardQueryError = ErrorResponse


export function useGetTenantDashboard<TData = Awaited<ReturnType<typeof getTenantDashboard>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantDashboard>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTenantDashboard>>,
          TError,
          Awaited<ReturnType<typeof getTenantDashboard>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetTenantDashboard<TData = Awaited<ReturnType<typeof getTenantDashboard>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantDashboard>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTenantDashboard>>,
          TError,
          Awaited<ReturnType<typeof getTenantDashboard>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetTenantDashboard<TData = Awaited<ReturnType<typeof getTenantDashboard>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantDashboard>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get the authenticated tenant contracts and issued bill snapshots
 */

export function useGetTenantDashboard<TData = Awaited<ReturnType<typeof getTenantDashboard>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantDashboard>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetTenantDashboardQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




