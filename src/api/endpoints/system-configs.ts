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
  DeleteSystemConfig200,
  ErrorResponse,
  GetSystemConfigsParams,
  SystemConfigCreateBody,
  SystemConfigListResponse,
  SystemConfigResponse,
  SystemConfigUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all system configurations
 */
export const getSystemConfigs = (
    params?: GetSystemConfigsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<SystemConfigListResponse>(
      {url: `/api/v1/system-configs`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetSystemConfigsQueryKey = (params?: GetSystemConfigsParams,) => {
    return [
    `/api/v1/system-configs`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetSystemConfigsQueryOptions = <TData = Awaited<ReturnType<typeof getSystemConfigs>>, TError = ErrorResponse>(params?: GetSystemConfigsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigs>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetSystemConfigsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getSystemConfigs>>> = ({ signal }) => getSystemConfigs(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigs>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetSystemConfigsQueryResult = NonNullable<Awaited<ReturnType<typeof getSystemConfigs>>>
export type GetSystemConfigsQueryError = ErrorResponse


export function useGetSystemConfigs<TData = Awaited<ReturnType<typeof getSystemConfigs>>, TError = ErrorResponse>(
 params: undefined |  GetSystemConfigsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigs>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSystemConfigs>>,
          TError,
          Awaited<ReturnType<typeof getSystemConfigs>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSystemConfigs<TData = Awaited<ReturnType<typeof getSystemConfigs>>, TError = ErrorResponse>(
 params?: GetSystemConfigsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigs>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSystemConfigs>>,
          TError,
          Awaited<ReturnType<typeof getSystemConfigs>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSystemConfigs<TData = Awaited<ReturnType<typeof getSystemConfigs>>, TError = ErrorResponse>(
 params?: GetSystemConfigsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigs>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all system configurations
 */

export function useGetSystemConfigs<TData = Awaited<ReturnType<typeof getSystemConfigs>>, TError = ErrorResponse>(
 params?: GetSystemConfigsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigs>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetSystemConfigsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Tạo một cấu hình toàn hệ thống mới
 * @summary Create a new system configuration
 */
export const createSystemConfig = (
    systemConfigCreateBody: SystemConfigCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<SystemConfigResponse>(
      {url: `/api/v1/system-configs`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: systemConfigCreateBody, signal
    },
      );
    }
  


export const getCreateSystemConfigMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createSystemConfig>>, TError,{data: SystemConfigCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createSystemConfig>>, TError,{data: SystemConfigCreateBody}, TContext> => {

const mutationKey = ['createSystemConfig'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createSystemConfig>>, {data: SystemConfigCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createSystemConfig(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateSystemConfigMutationResult = NonNullable<Awaited<ReturnType<typeof createSystemConfig>>>
    export type CreateSystemConfigMutationBody = SystemConfigCreateBody
    export type CreateSystemConfigMutationError = ErrorResponse

    /**
 * @summary Create a new system configuration
 */
export const useCreateSystemConfig = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createSystemConfig>>, TError,{data: SystemConfigCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createSystemConfig>>,
        TError,
        {data: SystemConfigCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateSystemConfigMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get a system configuration by ID
 */
export const getSystemConfigById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<SystemConfigResponse>(
      {url: `/api/v1/system-configs/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetSystemConfigByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/system-configs/${id}`
    ] as const;
    }

    
export const getGetSystemConfigByIdQueryOptions = <TData = Awaited<ReturnType<typeof getSystemConfigById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetSystemConfigByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getSystemConfigById>>> = ({ signal }) => getSystemConfigById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetSystemConfigByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getSystemConfigById>>>
export type GetSystemConfigByIdQueryError = ErrorResponse


export function useGetSystemConfigById<TData = Awaited<ReturnType<typeof getSystemConfigById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSystemConfigById>>,
          TError,
          Awaited<ReturnType<typeof getSystemConfigById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSystemConfigById<TData = Awaited<ReturnType<typeof getSystemConfigById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSystemConfigById>>,
          TError,
          Awaited<ReturnType<typeof getSystemConfigById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSystemConfigById<TData = Awaited<ReturnType<typeof getSystemConfigById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get a system configuration by ID
 */

export function useGetSystemConfigById<TData = Awaited<ReturnType<typeof getSystemConfigById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSystemConfigById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetSystemConfigByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Cập nhật cấu hình toàn hệ thống
 * @summary Update a system configuration
 */
export const updateSystemConfig = (
    id: string,
    systemConfigUpdateBody: SystemConfigUpdateBody,
 ) => {
      
      
      return mainInstance<SystemConfigResponse>(
      {url: `/api/v1/system-configs/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: systemConfigUpdateBody
    },
      );
    }
  


export const getUpdateSystemConfigMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateSystemConfig>>, TError,{id: string;data: SystemConfigUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateSystemConfig>>, TError,{id: string;data: SystemConfigUpdateBody}, TContext> => {

const mutationKey = ['updateSystemConfig'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateSystemConfig>>, {id: string;data: SystemConfigUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateSystemConfig(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateSystemConfigMutationResult = NonNullable<Awaited<ReturnType<typeof updateSystemConfig>>>
    export type UpdateSystemConfigMutationBody = SystemConfigUpdateBody
    export type UpdateSystemConfigMutationError = ErrorResponse

    /**
 * @summary Update a system configuration
 */
export const useUpdateSystemConfig = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateSystemConfig>>, TError,{id: string;data: SystemConfigUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateSystemConfig>>,
        TError,
        {id: string;data: SystemConfigUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateSystemConfigMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Xóa cấu hình toàn hệ thống
 * @summary Delete a system configuration
 */
export const deleteSystemConfig = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteSystemConfig200>(
      {url: `/api/v1/system-configs/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteSystemConfigMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteSystemConfig>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteSystemConfig>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteSystemConfig'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteSystemConfig>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteSystemConfig(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteSystemConfigMutationResult = NonNullable<Awaited<ReturnType<typeof deleteSystemConfig>>>
    
    export type DeleteSystemConfigMutationError = ErrorResponse

    /**
 * @summary Delete a system configuration
 */
export const useDeleteSystemConfig = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteSystemConfig>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteSystemConfig>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteSystemConfigMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    