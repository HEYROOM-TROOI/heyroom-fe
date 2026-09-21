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
  DeleteNotification200,
  ErrorResponse,
  GetNotificationDevices200,
  GetNotificationPreferences200,
  GetNotificationsParams,
  MarkNotificationsAsRead200,
  MarkNotificationsAsReadParams,
  NotificationDeviceRegister,
  NotificationListResponse,
  NotificationMutateBody,
  NotificationPreferenceUpdate,
  NotificationResponse,
  RegisterNotificationDevice200,
  UnreadCountResponse,
  UnregisterNotificationDevice200,
  UpdateNotificationPreferences200
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Returns paginated notifications for the authenticated user, including unread count.
 * @summary Get notifications of current user
 */
export const getNotifications = (
    params?: GetNotificationsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationListResponse>(
      {url: `/api/v1/notifications`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetNotificationsQueryKey = (params?: GetNotificationsParams,) => {
    return [
    `/api/v1/notifications`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetNotificationsQueryOptions = <TData = Awaited<ReturnType<typeof getNotifications>>, TError = ErrorResponse>(params?: GetNotificationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotifications>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetNotificationsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getNotifications>>> = ({ signal }) => getNotifications(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getNotifications>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetNotificationsQueryResult = NonNullable<Awaited<ReturnType<typeof getNotifications>>>
export type GetNotificationsQueryError = ErrorResponse


export function useGetNotifications<TData = Awaited<ReturnType<typeof getNotifications>>, TError = ErrorResponse>(
 params: undefined |  GetNotificationsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotifications>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotifications>>,
          TError,
          Awaited<ReturnType<typeof getNotifications>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotifications<TData = Awaited<ReturnType<typeof getNotifications>>, TError = ErrorResponse>(
 params?: GetNotificationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotifications>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotifications>>,
          TError,
          Awaited<ReturnType<typeof getNotifications>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotifications<TData = Awaited<ReturnType<typeof getNotifications>>, TError = ErrorResponse>(
 params?: GetNotificationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotifications>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get notifications of current user
 */

export function useGetNotifications<TData = Awaited<ReturnType<typeof getNotifications>>, TError = ErrorResponse>(
 params?: GetNotificationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotifications>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetNotificationsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create and send notification
 */
export const createNotification = (
    notificationMutateBody: NotificationMutateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationResponse>(
      {url: `/api/v1/notifications`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: notificationMutateBody, signal
    },
      );
    }
  


export const getCreateNotificationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createNotification>>, TError,{data: NotificationMutateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createNotification>>, TError,{data: NotificationMutateBody}, TContext> => {

const mutationKey = ['createNotification'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createNotification>>, {data: NotificationMutateBody}> = (props) => {
          const {data} = props ?? {};

          return  createNotification(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateNotificationMutationResult = NonNullable<Awaited<ReturnType<typeof createNotification>>>
    export type CreateNotificationMutationBody = NotificationMutateBody
    export type CreateNotificationMutationError = ErrorResponse

    /**
 * @summary Create and send notification
 */
export const useCreateNotification = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createNotification>>, TError,{data: NotificationMutateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createNotification>>,
        TError,
        {data: NotificationMutateBody},
        TContext
      > => {

      const mutationOptions = getCreateNotificationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get notification by ID
 */
export const getNotificationById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationResponse>(
      {url: `/api/v1/notifications/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetNotificationByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/notifications/${id}`
    ] as const;
    }

    
export const getGetNotificationByIdQueryOptions = <TData = Awaited<ReturnType<typeof getNotificationById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetNotificationByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getNotificationById>>> = ({ signal }) => getNotificationById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getNotificationById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetNotificationByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getNotificationById>>>
export type GetNotificationByIdQueryError = ErrorResponse


export function useGetNotificationById<TData = Awaited<ReturnType<typeof getNotificationById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationById>>,
          TError,
          Awaited<ReturnType<typeof getNotificationById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationById<TData = Awaited<ReturnType<typeof getNotificationById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationById>>,
          TError,
          Awaited<ReturnType<typeof getNotificationById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationById<TData = Awaited<ReturnType<typeof getNotificationById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get notification by ID
 */

export function useGetNotificationById<TData = Awaited<ReturnType<typeof getNotificationById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetNotificationByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Delete notification
 */
export const deleteNotification = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteNotification200>(
      {url: `/api/v1/notifications/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteNotificationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteNotification>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteNotification>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteNotification'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteNotification>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteNotification(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteNotificationMutationResult = NonNullable<Awaited<ReturnType<typeof deleteNotification>>>
    
    export type DeleteNotificationMutationError = ErrorResponse

    /**
 * @summary Delete notification
 */
export const useDeleteNotification = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteNotification>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteNotification>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteNotificationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Get the number of unread notifications for the current user
 * @summary Get unread notification count
 */
export const getUnreadNotificationCount = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UnreadCountResponse>(
      {url: `/api/v1/notifications/unread-count`, method: 'GET', signal
    },
      );
    }
  



export const getGetUnreadNotificationCountQueryKey = () => {
    return [
    `/api/v1/notifications/unread-count`
    ] as const;
    }

    
export const getGetUnreadNotificationCountQueryOptions = <TData = Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUnreadNotificationCountQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUnreadNotificationCount>>> = ({ signal }) => getUnreadNotificationCount(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUnreadNotificationCountQueryResult = NonNullable<Awaited<ReturnType<typeof getUnreadNotificationCount>>>
export type GetUnreadNotificationCountQueryError = ErrorResponse


export function useGetUnreadNotificationCount<TData = Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUnreadNotificationCount>>,
          TError,
          Awaited<ReturnType<typeof getUnreadNotificationCount>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUnreadNotificationCount<TData = Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUnreadNotificationCount>>,
          TError,
          Awaited<ReturnType<typeof getUnreadNotificationCount>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUnreadNotificationCount<TData = Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get unread notification count
 */

export function useGetUnreadNotificationCount<TData = Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUnreadNotificationCount>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUnreadNotificationCountQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Subscribe to real-time notifications using Server-Sent Events
 * @summary Subscribe to notifications via SSE
 */
export const subscribeToNotifications = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<string>(
      {url: `/api/v1/notifications/subscribe`, method: 'GET', signal
    },
      );
    }
  



export const getSubscribeToNotificationsQueryKey = () => {
    return [
    `/api/v1/notifications/subscribe`
    ] as const;
    }

    
export const getSubscribeToNotificationsQueryOptions = <TData = Awaited<ReturnType<typeof subscribeToNotifications>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof subscribeToNotifications>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getSubscribeToNotificationsQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof subscribeToNotifications>>> = ({ signal }) => subscribeToNotifications(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof subscribeToNotifications>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type SubscribeToNotificationsQueryResult = NonNullable<Awaited<ReturnType<typeof subscribeToNotifications>>>
export type SubscribeToNotificationsQueryError = ErrorResponse


export function useSubscribeToNotifications<TData = Awaited<ReturnType<typeof subscribeToNotifications>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof subscribeToNotifications>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof subscribeToNotifications>>,
          TError,
          Awaited<ReturnType<typeof subscribeToNotifications>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useSubscribeToNotifications<TData = Awaited<ReturnType<typeof subscribeToNotifications>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof subscribeToNotifications>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof subscribeToNotifications>>,
          TError,
          Awaited<ReturnType<typeof subscribeToNotifications>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useSubscribeToNotifications<TData = Awaited<ReturnType<typeof subscribeToNotifications>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof subscribeToNotifications>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Subscribe to notifications via SSE
 */

export function useSubscribeToNotifications<TData = Awaited<ReturnType<typeof subscribeToNotifications>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof subscribeToNotifications>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getSubscribeToNotificationsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Get notification preferences for the current user
 * @summary Get notification preferences
 */
export const getNotificationPreferences = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<GetNotificationPreferences200>(
      {url: `/api/v1/notifications/preferences`, method: 'GET', signal
    },
      );
    }
  



export const getGetNotificationPreferencesQueryKey = () => {
    return [
    `/api/v1/notifications/preferences`
    ] as const;
    }

    
export const getGetNotificationPreferencesQueryOptions = <TData = Awaited<ReturnType<typeof getNotificationPreferences>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationPreferences>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetNotificationPreferencesQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getNotificationPreferences>>> = ({ signal }) => getNotificationPreferences(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getNotificationPreferences>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetNotificationPreferencesQueryResult = NonNullable<Awaited<ReturnType<typeof getNotificationPreferences>>>
export type GetNotificationPreferencesQueryError = ErrorResponse


export function useGetNotificationPreferences<TData = Awaited<ReturnType<typeof getNotificationPreferences>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationPreferences>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationPreferences>>,
          TError,
          Awaited<ReturnType<typeof getNotificationPreferences>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationPreferences<TData = Awaited<ReturnType<typeof getNotificationPreferences>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationPreferences>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationPreferences>>,
          TError,
          Awaited<ReturnType<typeof getNotificationPreferences>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationPreferences<TData = Awaited<ReturnType<typeof getNotificationPreferences>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationPreferences>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get notification preferences
 */

export function useGetNotificationPreferences<TData = Awaited<ReturnType<typeof getNotificationPreferences>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationPreferences>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetNotificationPreferencesQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Update notification preferences for the current user
 * @summary Update notification preferences
 */
export const updateNotificationPreferences = (
    notificationPreferenceUpdate: NotificationPreferenceUpdate,
 ) => {
      
      
      return mainInstance<UpdateNotificationPreferences200>(
      {url: `/api/v1/notifications/preferences`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: notificationPreferenceUpdate
    },
      );
    }
  


export const getUpdateNotificationPreferencesMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateNotificationPreferences>>, TError,{data: NotificationPreferenceUpdate}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateNotificationPreferences>>, TError,{data: NotificationPreferenceUpdate}, TContext> => {

const mutationKey = ['updateNotificationPreferences'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateNotificationPreferences>>, {data: NotificationPreferenceUpdate}> = (props) => {
          const {data} = props ?? {};

          return  updateNotificationPreferences(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateNotificationPreferencesMutationResult = NonNullable<Awaited<ReturnType<typeof updateNotificationPreferences>>>
    export type UpdateNotificationPreferencesMutationBody = NotificationPreferenceUpdate
    export type UpdateNotificationPreferencesMutationError = ErrorResponse

    /**
 * @summary Update notification preferences
 */
export const useUpdateNotificationPreferences = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateNotificationPreferences>>, TError,{data: NotificationPreferenceUpdate}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateNotificationPreferences>>,
        TError,
        {data: NotificationPreferenceUpdate},
        TContext
      > => {

      const mutationOptions = getUpdateNotificationPreferencesMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Mark notifications as read
 */
export const markNotificationsAsRead = (
    params?: MarkNotificationsAsReadParams,
 ) => {
      
      
      return mainInstance<MarkNotificationsAsRead200>(
      {url: `/api/v1/notifications/mark-as-read`, method: 'PUT',
        params
    },
      );
    }
  


export const getMarkNotificationsAsReadMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markNotificationsAsRead>>, TError,{params?: MarkNotificationsAsReadParams}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof markNotificationsAsRead>>, TError,{params?: MarkNotificationsAsReadParams}, TContext> => {

const mutationKey = ['markNotificationsAsRead'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof markNotificationsAsRead>>, {params?: MarkNotificationsAsReadParams}> = (props) => {
          const {params} = props ?? {};

          return  markNotificationsAsRead(params,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type MarkNotificationsAsReadMutationResult = NonNullable<Awaited<ReturnType<typeof markNotificationsAsRead>>>
    
    export type MarkNotificationsAsReadMutationError = ErrorResponse

    /**
 * @summary Mark notifications as read
 */
export const useMarkNotificationsAsRead = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markNotificationsAsRead>>, TError,{params?: MarkNotificationsAsReadParams}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof markNotificationsAsRead>>,
        TError,
        {params?: MarkNotificationsAsReadParams},
        TContext
      > => {

      const mutationOptions = getMarkNotificationsAsReadMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Get list of active notification devices for the current user
 * @summary Get user notification devices
 */
export const getNotificationDevices = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<GetNotificationDevices200>(
      {url: `/api/v1/notifications/devices`, method: 'GET', signal
    },
      );
    }
  



export const getGetNotificationDevicesQueryKey = () => {
    return [
    `/api/v1/notifications/devices`
    ] as const;
    }

    
export const getGetNotificationDevicesQueryOptions = <TData = Awaited<ReturnType<typeof getNotificationDevices>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationDevices>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetNotificationDevicesQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getNotificationDevices>>> = ({ signal }) => getNotificationDevices(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getNotificationDevices>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetNotificationDevicesQueryResult = NonNullable<Awaited<ReturnType<typeof getNotificationDevices>>>
export type GetNotificationDevicesQueryError = ErrorResponse


export function useGetNotificationDevices<TData = Awaited<ReturnType<typeof getNotificationDevices>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationDevices>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationDevices>>,
          TError,
          Awaited<ReturnType<typeof getNotificationDevices>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationDevices<TData = Awaited<ReturnType<typeof getNotificationDevices>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationDevices>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationDevices>>,
          TError,
          Awaited<ReturnType<typeof getNotificationDevices>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationDevices<TData = Awaited<ReturnType<typeof getNotificationDevices>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationDevices>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get user notification devices
 */

export function useGetNotificationDevices<TData = Awaited<ReturnType<typeof getNotificationDevices>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationDevices>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetNotificationDevicesQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Register a new device for push notifications
 * @summary Register notification device
 */
export const registerNotificationDevice = (
    notificationDeviceRegister: NotificationDeviceRegister,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RegisterNotificationDevice200>(
      {url: `/api/v1/notifications/devices`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: notificationDeviceRegister, signal
    },
      );
    }
  


export const getRegisterNotificationDeviceMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof registerNotificationDevice>>, TError,{data: NotificationDeviceRegister}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof registerNotificationDevice>>, TError,{data: NotificationDeviceRegister}, TContext> => {

const mutationKey = ['registerNotificationDevice'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof registerNotificationDevice>>, {data: NotificationDeviceRegister}> = (props) => {
          const {data} = props ?? {};

          return  registerNotificationDevice(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RegisterNotificationDeviceMutationResult = NonNullable<Awaited<ReturnType<typeof registerNotificationDevice>>>
    export type RegisterNotificationDeviceMutationBody = NotificationDeviceRegister
    export type RegisterNotificationDeviceMutationError = ErrorResponse

    /**
 * @summary Register notification device
 */
export const useRegisterNotificationDevice = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof registerNotificationDevice>>, TError,{data: NotificationDeviceRegister}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof registerNotificationDevice>>,
        TError,
        {data: NotificationDeviceRegister},
        TContext
      > => {

      const mutationOptions = getRegisterNotificationDeviceMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Deactivate a notification device for the current user
 * @summary Remove notification device
 */
export const unregisterNotificationDevice = (
    id: string,
 ) => {
      
      
      return mainInstance<UnregisterNotificationDevice200>(
      {url: `/api/v1/notifications/devices/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getUnregisterNotificationDeviceMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof unregisterNotificationDevice>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof unregisterNotificationDevice>>, TError,{id: string}, TContext> => {

const mutationKey = ['unregisterNotificationDevice'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof unregisterNotificationDevice>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  unregisterNotificationDevice(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UnregisterNotificationDeviceMutationResult = NonNullable<Awaited<ReturnType<typeof unregisterNotificationDevice>>>
    
    export type UnregisterNotificationDeviceMutationError = ErrorResponse

    /**
 * @summary Remove notification device
 */
export const useUnregisterNotificationDevice = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof unregisterNotificationDevice>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof unregisterNotificationDevice>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getUnregisterNotificationDeviceMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    