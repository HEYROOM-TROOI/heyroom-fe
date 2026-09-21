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
  DeleteRefreshTokenAuditLog200,
  GetRefreshTokenAuditLogsParams,
  RefreshTokenAuditLogCreateBody,
  RefreshTokenAuditLogListResponse,
  RefreshTokenAuditLogResponse,
  RefreshTokenAuditLogUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all refresh token audit logs
 */
export const getRefreshTokenAuditLogs = (
    params?: GetRefreshTokenAuditLogsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RefreshTokenAuditLogListResponse>(
      {url: `/api/v1/refresh-token-audit-logs`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetRefreshTokenAuditLogsQueryKey = (params?: GetRefreshTokenAuditLogsParams,) => {
    return [
    `/api/v1/refresh-token-audit-logs`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetRefreshTokenAuditLogsQueryOptions = <TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError = void>(params?: GetRefreshTokenAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRefreshTokenAuditLogsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>> = ({ signal }) => getRefreshTokenAuditLogs(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRefreshTokenAuditLogsQueryResult = NonNullable<Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>>
export type GetRefreshTokenAuditLogsQueryError = void


export function useGetRefreshTokenAuditLogs<TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError = void>(
 params: undefined |  GetRefreshTokenAuditLogsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>,
          TError,
          Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRefreshTokenAuditLogs<TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError = void>(
 params?: GetRefreshTokenAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>,
          TError,
          Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRefreshTokenAuditLogs<TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError = void>(
 params?: GetRefreshTokenAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all refresh token audit logs
 */

export function useGetRefreshTokenAuditLogs<TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError = void>(
 params?: GetRefreshTokenAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogs>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetRefreshTokenAuditLogsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create refresh token audit log
 */
export const createRefreshTokenAuditLog = (
    refreshTokenAuditLogCreateBody: RefreshTokenAuditLogCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RefreshTokenAuditLogResponse>(
      {url: `/api/v1/refresh-token-audit-logs`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: refreshTokenAuditLogCreateBody, signal
    },
      );
    }
  


export const getCreateRefreshTokenAuditLogMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRefreshTokenAuditLog>>, TError,{data: RefreshTokenAuditLogCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createRefreshTokenAuditLog>>, TError,{data: RefreshTokenAuditLogCreateBody}, TContext> => {

const mutationKey = ['createRefreshTokenAuditLog'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createRefreshTokenAuditLog>>, {data: RefreshTokenAuditLogCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createRefreshTokenAuditLog(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateRefreshTokenAuditLogMutationResult = NonNullable<Awaited<ReturnType<typeof createRefreshTokenAuditLog>>>
    export type CreateRefreshTokenAuditLogMutationBody = RefreshTokenAuditLogCreateBody
    export type CreateRefreshTokenAuditLogMutationError = void

    /**
 * @summary Create refresh token audit log
 */
export const useCreateRefreshTokenAuditLog = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRefreshTokenAuditLog>>, TError,{data: RefreshTokenAuditLogCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createRefreshTokenAuditLog>>,
        TError,
        {data: RefreshTokenAuditLogCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateRefreshTokenAuditLogMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get refresh token audit log by ID
 */
export const getRefreshTokenAuditLogById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RefreshTokenAuditLogResponse>(
      {url: `/api/v1/refresh-token-audit-logs/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetRefreshTokenAuditLogByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/refresh-token-audit-logs/${id}`
    ] as const;
    }

    
export const getGetRefreshTokenAuditLogByIdQueryOptions = <TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRefreshTokenAuditLogByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>> = ({ signal }) => getRefreshTokenAuditLogById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRefreshTokenAuditLogByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>>
export type GetRefreshTokenAuditLogByIdQueryError = void


export function useGetRefreshTokenAuditLogById<TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>,
          TError,
          Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRefreshTokenAuditLogById<TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>,
          TError,
          Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRefreshTokenAuditLogById<TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get refresh token audit log by ID
 */

export function useGetRefreshTokenAuditLogById<TData = Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRefreshTokenAuditLogById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetRefreshTokenAuditLogByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update refresh token audit log
 */
export const updateRefreshTokenAuditLog = (
    id: string,
    refreshTokenAuditLogUpdateBody: RefreshTokenAuditLogUpdateBody,
 ) => {
      
      
      return mainInstance<RefreshTokenAuditLogResponse>(
      {url: `/api/v1/refresh-token-audit-logs/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: refreshTokenAuditLogUpdateBody
    },
      );
    }
  


export const getUpdateRefreshTokenAuditLogMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRefreshTokenAuditLog>>, TError,{id: string;data: RefreshTokenAuditLogUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateRefreshTokenAuditLog>>, TError,{id: string;data: RefreshTokenAuditLogUpdateBody}, TContext> => {

const mutationKey = ['updateRefreshTokenAuditLog'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateRefreshTokenAuditLog>>, {id: string;data: RefreshTokenAuditLogUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateRefreshTokenAuditLog(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateRefreshTokenAuditLogMutationResult = NonNullable<Awaited<ReturnType<typeof updateRefreshTokenAuditLog>>>
    export type UpdateRefreshTokenAuditLogMutationBody = RefreshTokenAuditLogUpdateBody
    export type UpdateRefreshTokenAuditLogMutationError = void

    /**
 * @summary Update refresh token audit log
 */
export const useUpdateRefreshTokenAuditLog = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRefreshTokenAuditLog>>, TError,{id: string;data: RefreshTokenAuditLogUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateRefreshTokenAuditLog>>,
        TError,
        {id: string;data: RefreshTokenAuditLogUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateRefreshTokenAuditLogMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete refresh token audit log
 */
export const deleteRefreshTokenAuditLog = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteRefreshTokenAuditLog200>(
      {url: `/api/v1/refresh-token-audit-logs/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteRefreshTokenAuditLogMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteRefreshTokenAuditLog>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteRefreshTokenAuditLog>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteRefreshTokenAuditLog'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteRefreshTokenAuditLog>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteRefreshTokenAuditLog(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteRefreshTokenAuditLogMutationResult = NonNullable<Awaited<ReturnType<typeof deleteRefreshTokenAuditLog>>>
    
    export type DeleteRefreshTokenAuditLogMutationError = void

    /**
 * @summary Delete refresh token audit log
 */
export const useDeleteRefreshTokenAuditLog = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteRefreshTokenAuditLog>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteRefreshTokenAuditLog>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteRefreshTokenAuditLogMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    