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
  ErrorResponse,
  GetNotificationTemplatesParams,
  NotificationTemplateBody,
  NotificationTemplateListResponse,
  NotificationTemplateResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List notification templates (Owner/Staff/Admin)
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
 * @summary List notification templates (Owner/Staff/Admin)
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
 * @summary Create a notification template for the in_app/push channels
 */
export const createNotificationTemplate = (
    notificationTemplateBody: NotificationTemplateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationTemplateResponse>(
      {url: `/api/v1/notification-templates`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: notificationTemplateBody, signal
    },
      );
    }
  


export const getCreateNotificationTemplateMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createNotificationTemplate>>, TError,{data: NotificationTemplateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createNotificationTemplate>>, TError,{data: NotificationTemplateBody}, TContext> => {

const mutationKey = ['createNotificationTemplate'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createNotificationTemplate>>, {data: NotificationTemplateBody}> = (props) => {
          const {data} = props ?? {};

          return  createNotificationTemplate(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateNotificationTemplateMutationResult = NonNullable<Awaited<ReturnType<typeof createNotificationTemplate>>>
    export type CreateNotificationTemplateMutationBody = NotificationTemplateBody
    export type CreateNotificationTemplateMutationError = ErrorResponse

    /**
 * @summary Create a notification template for the in_app/push channels
 */
export const useCreateNotificationTemplate = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createNotificationTemplate>>, TError,{data: NotificationTemplateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createNotificationTemplate>>,
        TError,
        {data: NotificationTemplateBody},
        TContext
      > => {

      const mutationOptions = getCreateNotificationTemplateMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get one notification template
 */
export const getNotificationTemplateById = (
    templateId: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationTemplateResponse>(
      {url: `/api/v1/notification-templates/${templateId}`, method: 'GET', signal
    },
      );
    }
  



export const getGetNotificationTemplateByIdQueryKey = (templateId?: string,) => {
    return [
    `/api/v1/notification-templates/${templateId}`
    ] as const;
    }

    
export const getGetNotificationTemplateByIdQueryOptions = <TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(templateId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetNotificationTemplateByIdQueryKey(templateId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getNotificationTemplateById>>> = ({ signal }) => getNotificationTemplateById(templateId, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(templateId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetNotificationTemplateByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getNotificationTemplateById>>>
export type GetNotificationTemplateByIdQueryError = ErrorResponse


export function useGetNotificationTemplateById<TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(
 templateId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationTemplateById>>,
          TError,
          Awaited<ReturnType<typeof getNotificationTemplateById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationTemplateById<TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(
 templateId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationTemplateById>>,
          TError,
          Awaited<ReturnType<typeof getNotificationTemplateById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationTemplateById<TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(
 templateId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get one notification template
 */

export function useGetNotificationTemplateById<TData = Awaited<ReturnType<typeof getNotificationTemplateById>>, TError = ErrorResponse>(
 templateId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationTemplateById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetNotificationTemplateByIdQueryOptions(templateId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update a notification template
 */
export const updateNotificationTemplate = (
    templateId: string,
    notificationTemplateBody: NotificationTemplateBody,
 ) => {
      
      
      return mainInstance<NotificationTemplateResponse>(
      {url: `/api/v1/notification-templates/${templateId}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: notificationTemplateBody
    },
      );
    }
  


export const getUpdateNotificationTemplateMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateNotificationTemplate>>, TError,{templateId: string;data: NotificationTemplateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateNotificationTemplate>>, TError,{templateId: string;data: NotificationTemplateBody}, TContext> => {

const mutationKey = ['updateNotificationTemplate'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateNotificationTemplate>>, {templateId: string;data: NotificationTemplateBody}> = (props) => {
          const {templateId,data} = props ?? {};

          return  updateNotificationTemplate(templateId,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateNotificationTemplateMutationResult = NonNullable<Awaited<ReturnType<typeof updateNotificationTemplate>>>
    export type UpdateNotificationTemplateMutationBody = NotificationTemplateBody
    export type UpdateNotificationTemplateMutationError = ErrorResponse

    /**
 * @summary Update a notification template
 */
export const useUpdateNotificationTemplate = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateNotificationTemplate>>, TError,{templateId: string;data: NotificationTemplateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateNotificationTemplate>>,
        TError,
        {templateId: string;data: NotificationTemplateBody},
        TContext
      > => {

      const mutationOptions = getUpdateNotificationTemplateMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Soft-delete a notification template
 */
export const deleteNotificationTemplate = (
    templateId: string,
 ) => {
      
      
      return mainInstance<NotificationTemplateResponse>(
      {url: `/api/v1/notification-templates/${templateId}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteNotificationTemplateMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteNotificationTemplate>>, TError,{templateId: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteNotificationTemplate>>, TError,{templateId: string}, TContext> => {

const mutationKey = ['deleteNotificationTemplate'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteNotificationTemplate>>, {templateId: string}> = (props) => {
          const {templateId} = props ?? {};

          return  deleteNotificationTemplate(templateId,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteNotificationTemplateMutationResult = NonNullable<Awaited<ReturnType<typeof deleteNotificationTemplate>>>
    
    export type DeleteNotificationTemplateMutationError = ErrorResponse

    /**
 * @summary Soft-delete a notification template
 */
export const useDeleteNotificationTemplate = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteNotificationTemplate>>, TError,{templateId: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteNotificationTemplate>>,
        TError,
        {templateId: string},
        TContext
      > => {

      const mutationOptions = getDeleteNotificationTemplateMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    