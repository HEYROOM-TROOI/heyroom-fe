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
  AuthAuditLogCreateBody,
  AuthAuditLogListResponse,
  AuthAuditLogResponse,
  AuthAuditLogUpdateBody,
  DeleteAuthAuditLog200,
  GetAuthAuditLogsParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all auth audit logs
 */
export const getAuthAuditLogs = (
    params?: GetAuthAuditLogsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AuthAuditLogListResponse>(
      {url: `/api/v1/auth-audit-logs`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetAuthAuditLogsQueryKey = (params?: GetAuthAuditLogsParams,) => {
    return [
    `/api/v1/auth-audit-logs`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetAuthAuditLogsQueryOptions = <TData = Awaited<ReturnType<typeof getAuthAuditLogs>>, TError = void>(params?: GetAuthAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogs>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAuthAuditLogsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAuthAuditLogs>>> = ({ signal }) => getAuthAuditLogs(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogs>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAuthAuditLogsQueryResult = NonNullable<Awaited<ReturnType<typeof getAuthAuditLogs>>>
export type GetAuthAuditLogsQueryError = void


export function useGetAuthAuditLogs<TData = Awaited<ReturnType<typeof getAuthAuditLogs>>, TError = void>(
 params: undefined |  GetAuthAuditLogsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogs>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuthAuditLogs>>,
          TError,
          Awaited<ReturnType<typeof getAuthAuditLogs>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuthAuditLogs<TData = Awaited<ReturnType<typeof getAuthAuditLogs>>, TError = void>(
 params?: GetAuthAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogs>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuthAuditLogs>>,
          TError,
          Awaited<ReturnType<typeof getAuthAuditLogs>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuthAuditLogs<TData = Awaited<ReturnType<typeof getAuthAuditLogs>>, TError = void>(
 params?: GetAuthAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogs>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all auth audit logs
 */

export function useGetAuthAuditLogs<TData = Awaited<ReturnType<typeof getAuthAuditLogs>>, TError = void>(
 params?: GetAuthAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogs>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAuthAuditLogsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create auth audit log
 */
export const createAuthAuditLog = (
    authAuditLogCreateBody: AuthAuditLogCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AuthAuditLogResponse>(
      {url: `/api/v1/auth-audit-logs`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: authAuditLogCreateBody, signal
    },
      );
    }
  


export const getCreateAuthAuditLogMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createAuthAuditLog>>, TError,{data: AuthAuditLogCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createAuthAuditLog>>, TError,{data: AuthAuditLogCreateBody}, TContext> => {

const mutationKey = ['createAuthAuditLog'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createAuthAuditLog>>, {data: AuthAuditLogCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createAuthAuditLog(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateAuthAuditLogMutationResult = NonNullable<Awaited<ReturnType<typeof createAuthAuditLog>>>
    export type CreateAuthAuditLogMutationBody = AuthAuditLogCreateBody
    export type CreateAuthAuditLogMutationError = void

    /**
 * @summary Create auth audit log
 */
export const useCreateAuthAuditLog = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createAuthAuditLog>>, TError,{data: AuthAuditLogCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createAuthAuditLog>>,
        TError,
        {data: AuthAuditLogCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateAuthAuditLogMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get auth audit log by ID
 */
export const getAuthAuditLogById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AuthAuditLogResponse>(
      {url: `/api/v1/auth-audit-logs/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetAuthAuditLogByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/auth-audit-logs/${id}`
    ] as const;
    }

    
export const getGetAuthAuditLogByIdQueryOptions = <TData = Awaited<ReturnType<typeof getAuthAuditLogById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAuthAuditLogByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAuthAuditLogById>>> = ({ signal }) => getAuthAuditLogById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAuthAuditLogByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getAuthAuditLogById>>>
export type GetAuthAuditLogByIdQueryError = void


export function useGetAuthAuditLogById<TData = Awaited<ReturnType<typeof getAuthAuditLogById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuthAuditLogById>>,
          TError,
          Awaited<ReturnType<typeof getAuthAuditLogById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuthAuditLogById<TData = Awaited<ReturnType<typeof getAuthAuditLogById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuthAuditLogById>>,
          TError,
          Awaited<ReturnType<typeof getAuthAuditLogById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuthAuditLogById<TData = Awaited<ReturnType<typeof getAuthAuditLogById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get auth audit log by ID
 */

export function useGetAuthAuditLogById<TData = Awaited<ReturnType<typeof getAuthAuditLogById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuthAuditLogById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAuthAuditLogByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update auth audit log
 */
export const updateAuthAuditLog = (
    id: string,
    authAuditLogUpdateBody: AuthAuditLogUpdateBody,
 ) => {
      
      
      return mainInstance<AuthAuditLogResponse>(
      {url: `/api/v1/auth-audit-logs/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: authAuditLogUpdateBody
    },
      );
    }
  


export const getUpdateAuthAuditLogMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateAuthAuditLog>>, TError,{id: string;data: AuthAuditLogUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateAuthAuditLog>>, TError,{id: string;data: AuthAuditLogUpdateBody}, TContext> => {

const mutationKey = ['updateAuthAuditLog'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateAuthAuditLog>>, {id: string;data: AuthAuditLogUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateAuthAuditLog(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateAuthAuditLogMutationResult = NonNullable<Awaited<ReturnType<typeof updateAuthAuditLog>>>
    export type UpdateAuthAuditLogMutationBody = AuthAuditLogUpdateBody
    export type UpdateAuthAuditLogMutationError = void

    /**
 * @summary Update auth audit log
 */
export const useUpdateAuthAuditLog = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateAuthAuditLog>>, TError,{id: string;data: AuthAuditLogUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateAuthAuditLog>>,
        TError,
        {id: string;data: AuthAuditLogUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateAuthAuditLogMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete auth audit log
 */
export const deleteAuthAuditLog = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteAuthAuditLog200>(
      {url: `/api/v1/auth-audit-logs/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteAuthAuditLogMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAuthAuditLog>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteAuthAuditLog>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteAuthAuditLog'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteAuthAuditLog>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteAuthAuditLog(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteAuthAuditLogMutationResult = NonNullable<Awaited<ReturnType<typeof deleteAuthAuditLog>>>
    
    export type DeleteAuthAuditLogMutationError = void

    /**
 * @summary Delete auth audit log
 */
export const useDeleteAuthAuditLog = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAuthAuditLog>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteAuthAuditLog>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteAuthAuditLogMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    