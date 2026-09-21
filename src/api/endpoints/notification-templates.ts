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
  DeleteNotificationTemplate200,
  ErrorResponse,
  GetNotificationTemplatesParams,
  NotificationTemplateCreateBody,
  NotificationTemplateListResponse,
  NotificationTemplateResponse,
  NotificationTemplateUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all notification templates
 */
export const getNotificationTemplates = (
    params?: GetNotificationTemplatesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationTemplateListResponse>(
      {url: `/api/v1/notification-templates`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetNotificationTemplatesQueryKey = (params?: GetNotificationTemplatesParams,) => {
    return [
    `/api/v1/notification-templates`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetNotificationTemplatesQueryOptions = <TData = Awaited<ReturnType<typeof getNotificationTemplates>>, TError = ErrorResponse>(params?: GetNotificationTemplatesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplates>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetNotificationTemplatesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getNotificationTemplates>>> = ({ signal }) => getNotificationTemplates(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplates>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetNotificationTemplatesQueryResult = NonNullable<Awaited<ReturnType<typeof getNotificationTemplates>>>
export type GetNotificationTemplatesQueryError = ErrorResponse


export function useGetNotificationTemplates<TData = Awaited<ReturnType<typeof getNotificationTemplates>>, TError = ErrorResponse>(
 params: undefined |  GetNotificationTemplatesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplates>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationTemplates>>,
          TError,
          Awaited<ReturnType<typeof getNotificationTemplates>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationTemplates<TData = Awaited<ReturnType<typeof getNotificationTemplates>>, TError = ErrorResponse>(
 params?: GetNotificationTemplatesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplates>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationTemplates>>,
          TError,
          Awaited<ReturnType<typeof getNotificationTemplates>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationTemplates<TData = Awaited<ReturnType<typeof getNotificationTemplates>>, TError = ErrorResponse>(
 params?: GetNotificationTemplatesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplates>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all notification templates
 */

export function useGetNotificationTemplates<TData = Awaited<ReturnType<typeof getNotificationTemplates>>, TError = ErrorResponse>(
 params?: GetNotificationTemplatesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplates>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetNotificationTemplatesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Trường `code` là tuỳ chọn. Nếu không truyền, hệ thống sẽ tự sinh từ `name`.
 * @summary Create a new notification template
 */
export const createNotificationTemplate = (
    notificationTemplateCreateBody: NotificationTemplateCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationTemplateResponse>(
      {url: `/api/v1/notification-templates`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: notificationTemplateCreateBody, signal
    },
      );
    }
  


export const getCreateNotificationTemplateMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createNotificationTemplate>>, TError,{data: NotificationTemplateCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createNotificationTemplate>>, TError,{data: NotificationTemplateCreateBody}, TContext> => {

const mutationKey = ['createNotificationTemplate'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createNotificationTemplate>>, {data: NotificationTemplateCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createNotificationTemplate(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateNotificationTemplateMutationResult = NonNullable<Awaited<ReturnType<typeof createNotificationTemplate>>>
    export type CreateNotificationTemplateMutationBody = NotificationTemplateCreateBody
    export type CreateNotificationTemplateMutationError = ErrorResponse

    /**
 * @summary Create a new notification template
 */
export const useCreateNotificationTemplate = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createNotificationTemplate>>, TError,{data: NotificationTemplateCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createNotificationTemplate>>,
        TError,
        {data: NotificationTemplateCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateNotificationTemplateMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get a notification template by ID
 */
export const getNotificationTemplateById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationTemplateResponse>(
      {url: `/api/v1/notification-templates/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetNotificationTemplateByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/notification-templates/${id}`
    ] as const;
    }

    
export const getGetNotificationTemplateByIdQueryOptions = <TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetNotificationTemplateByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getNotificationTemplateById>>> = ({ signal }) => getNotificationTemplateById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetNotificationTemplateByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getNotificationTemplateById>>>
export type GetNotificationTemplateByIdQueryError = ErrorResponse


export function useGetNotificationTemplateById<TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationTemplateById>>,
          TError,
          Awaited<ReturnType<typeof getNotificationTemplateById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationTemplateById<TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationTemplateById>>,
          TError,
          Awaited<ReturnType<typeof getNotificationTemplateById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationTemplateById<TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get a notification template by ID
 */

export function useGetNotificationTemplateById<TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetNotificationTemplateByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update a notification template
 */
export const updateNotificationTemplate = (
    id: string,
    notificationTemplateUpdateBody: NotificationTemplateUpdateBody,
 ) => {
      
      
      return mainInstance<NotificationTemplateResponse>(
      {url: `/api/v1/notification-templates/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: notificationTemplateUpdateBody
    },
      );
    }
  


export const getUpdateNotificationTemplateMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateNotificationTemplate>>, TError,{id: string;data: NotificationTemplateUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateNotificationTemplate>>, TError,{id: string;data: NotificationTemplateUpdateBody}, TContext> => {

const mutationKey = ['updateNotificationTemplate'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateNotificationTemplate>>, {id: string;data: NotificationTemplateUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateNotificationTemplate(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateNotificationTemplateMutationResult = NonNullable<Awaited<ReturnType<typeof updateNotificationTemplate>>>
    export type UpdateNotificationTemplateMutationBody = NotificationTemplateUpdateBody
    export type UpdateNotificationTemplateMutationError = ErrorResponse

    /**
 * @summary Update a notification template
 */
export const useUpdateNotificationTemplate = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateNotificationTemplate>>, TError,{id: string;data: NotificationTemplateUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateNotificationTemplate>>,
        TError,
        {id: string;data: NotificationTemplateUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateNotificationTemplateMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete a notification template
 */
export const deleteNotificationTemplate = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteNotificationTemplate200>(
      {url: `/api/v1/notification-templates/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteNotificationTemplateMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteNotificationTemplate>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteNotificationTemplate>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteNotificationTemplate'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteNotificationTemplate>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteNotificationTemplate(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteNotificationTemplateMutationResult = NonNullable<Awaited<ReturnType<typeof deleteNotificationTemplate>>>
    
    export type DeleteNotificationTemplateMutationError = ErrorResponse

    /**
 * @summary Delete a notification template
 */
export const useDeleteNotificationTemplate = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteNotificationTemplate>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteNotificationTemplate>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteNotificationTemplateMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    