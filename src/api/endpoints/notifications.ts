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
  GetNotificationHistoryParams,
  GetNotificationsParams,
  GetPlatformNotificationHistoryParams,
  NotificationCreateBody,
  NotificationCreateResponse,
  NotificationDeviceListResponse,
  NotificationDeviceMutationResponse,
  NotificationDeviceRegisterBody,
  NotificationHistoryResponse,
  NotificationListResponse,
  NotificationPlatformCreateBody,
  NotificationPlatformPreviewBody,
  NotificationPlatformPreviewResponse,
  NotificationPreferencesResponse,
  NotificationPreferencesUpdateBody,
  NotificationReadAllResponse,
  NotificationReadResponse,
  NotificationUnreadCountResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Inbox of the current user's receipts, newest first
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
 * @summary Inbox of the current user's receipts, newest first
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
 * @summary Create a notification campaign for Owner/Staff within their property scope
 */
export const createNotification = (
    notificationCreateBody: NotificationCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationCreateResponse>(
      {url: `/api/v1/notifications`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: notificationCreateBody, signal
    },
      );
    }
  


export const getCreateNotificationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createNotification>>, TError,{data: NotificationCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createNotification>>, TError,{data: NotificationCreateBody}, TContext> => {

const mutationKey = ['createNotification'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createNotification>>, {data: NotificationCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createNotification(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateNotificationMutationResult = NonNullable<Awaited<ReturnType<typeof createNotification>>>
    export type CreateNotificationMutationBody = NotificationCreateBody
    export type CreateNotificationMutationError = ErrorResponse

    /**
 * @summary Create a notification campaign for Owner/Staff within their property scope
 */
export const useCreateNotification = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createNotification>>, TError,{data: NotificationCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createNotification>>,
        TError,
        {data: NotificationCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateNotificationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Unread in-app count for the current user
 */
export const getUnreadNotificationCount = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationUnreadCountResponse>(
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
 * @summary Unread in-app count for the current user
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
 * @summary Mark one of the current user receipts as read (idempotent)
 */
export const markNotificationRead = (
    receiptId: string,
 ) => {
      
      
      return mainInstance<NotificationReadResponse>(
      {url: `/api/v1/notifications/${receiptId}/read`, method: 'PATCH'
    },
      );
    }
  


export const getMarkNotificationReadMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markNotificationRead>>, TError,{receiptId: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof markNotificationRead>>, TError,{receiptId: string}, TContext> => {

const mutationKey = ['markNotificationRead'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof markNotificationRead>>, {receiptId: string}> = (props) => {
          const {receiptId} = props ?? {};

          return  markNotificationRead(receiptId,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type MarkNotificationReadMutationResult = NonNullable<Awaited<ReturnType<typeof markNotificationRead>>>
    
    export type MarkNotificationReadMutationError = ErrorResponse

    /**
 * @summary Mark one of the current user receipts as read (idempotent)
 */
export const useMarkNotificationRead = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markNotificationRead>>, TError,{receiptId: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof markNotificationRead>>,
        TError,
        {receiptId: string},
        TContext
      > => {

      const mutationOptions = getMarkNotificationReadMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Mark every unread receipt of the current user as read
 */
export const markAllNotificationsRead = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationReadAllResponse>(
      {url: `/api/v1/notifications/read-all`, method: 'POST', signal
    },
      );
    }
  


export const getMarkAllNotificationsReadMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markAllNotificationsRead>>, TError,void, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof markAllNotificationsRead>>, TError,void, TContext> => {

const mutationKey = ['markAllNotificationsRead'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof markAllNotificationsRead>>, void> = () => {
          

          return  markAllNotificationsRead()
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type MarkAllNotificationsReadMutationResult = NonNullable<Awaited<ReturnType<typeof markAllNotificationsRead>>>
    
    export type MarkAllNotificationsReadMutationError = ErrorResponse

    /**
 * @summary Mark every unread receipt of the current user as read
 */
export const useMarkAllNotificationsRead = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof markAllNotificationsRead>>, TError,void, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof markAllNotificationsRead>>,
        TError,
        void,
        TContext
      > => {

      const mutationOptions = getMarkAllNotificationsReadMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Campaign history within the actor property scope (Owner/Staff/Admin)
 */
export const getNotificationHistory = (
    params?: GetNotificationHistoryParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationHistoryResponse>(
      {url: `/api/v1/notifications/history`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetNotificationHistoryQueryKey = (params?: GetNotificationHistoryParams,) => {
    return [
    `/api/v1/notifications/history`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetNotificationHistoryQueryOptions = <TData = Awaited<ReturnType<typeof getNotificationHistory>>, TError = ErrorResponse>(params?: GetNotificationHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationHistory>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetNotificationHistoryQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getNotificationHistory>>> = ({ signal }) => getNotificationHistory(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getNotificationHistory>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetNotificationHistoryQueryResult = NonNullable<Awaited<ReturnType<typeof getNotificationHistory>>>
export type GetNotificationHistoryQueryError = ErrorResponse


export function useGetNotificationHistory<TData = Awaited<ReturnType<typeof getNotificationHistory>>, TError = ErrorResponse>(
 params: undefined |  GetNotificationHistoryParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationHistory>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationHistory>>,
          TError,
          Awaited<ReturnType<typeof getNotificationHistory>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationHistory<TData = Awaited<ReturnType<typeof getNotificationHistory>>, TError = ErrorResponse>(
 params?: GetNotificationHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationHistory>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getNotificationHistory>>,
          TError,
          Awaited<ReturnType<typeof getNotificationHistory>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetNotificationHistory<TData = Awaited<ReturnType<typeof getNotificationHistory>>, TError = ErrorResponse>(
 params?: GetNotificationHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationHistory>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Campaign history within the actor property scope (Owner/Staff/Admin)
 */

export function useGetNotificationHistory<TData = Awaited<ReturnType<typeof getNotificationHistory>>, TError = ErrorResponse>(
 params?: GetNotificationHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getNotificationHistory>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetNotificationHistoryQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Cancel a scheduled campaign before delivery starts
 */
export const cancelNotification = (
    campaignId: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationCreateResponse>(
      {url: `/api/v1/notifications/${campaignId}/cancel`, method: 'POST', signal
    },
      );
    }
  


export const getCancelNotificationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelNotification>>, TError,{campaignId: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof cancelNotification>>, TError,{campaignId: string}, TContext> => {

const mutationKey = ['cancelNotification'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof cancelNotification>>, {campaignId: string}> = (props) => {
          const {campaignId} = props ?? {};

          return  cancelNotification(campaignId,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CancelNotificationMutationResult = NonNullable<Awaited<ReturnType<typeof cancelNotification>>>
    
    export type CancelNotificationMutationError = ErrorResponse

    /**
 * @summary Cancel a scheduled campaign before delivery starts
 */
export const useCancelNotification = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelNotification>>, TError,{campaignId: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof cancelNotification>>,
        TError,
        {campaignId: string},
        TContext
      > => {

      const mutationOptions = getCancelNotificationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Push devices registered by the current user
 */
export const getNotificationDevices = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationDeviceListResponse>(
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
 * @summary Push devices registered by the current user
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
 * @summary Register the current device/push subscription for the current user (idempotent upsert)
 */
export const registerNotificationDevice = (
    notificationDeviceRegisterBody: NotificationDeviceRegisterBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationDeviceMutationResponse>(
      {url: `/api/v1/notifications/devices`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: notificationDeviceRegisterBody, signal
    },
      );
    }
  


export const getRegisterNotificationDeviceMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof registerNotificationDevice>>, TError,{data: NotificationDeviceRegisterBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof registerNotificationDevice>>, TError,{data: NotificationDeviceRegisterBody}, TContext> => {

const mutationKey = ['registerNotificationDevice'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof registerNotificationDevice>>, {data: NotificationDeviceRegisterBody}> = (props) => {
          const {data} = props ?? {};

          return  registerNotificationDevice(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RegisterNotificationDeviceMutationResult = NonNullable<Awaited<ReturnType<typeof registerNotificationDevice>>>
    export type RegisterNotificationDeviceMutationBody = NotificationDeviceRegisterBody
    export type RegisterNotificationDeviceMutationError = ErrorResponse

    /**
 * @summary Register the current device/push subscription for the current user (idempotent upsert)
 */
export const useRegisterNotificationDevice = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof registerNotificationDevice>>, TError,{data: NotificationDeviceRegisterBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof registerNotificationDevice>>,
        TError,
        {data: NotificationDeviceRegisterBody},
        TContext
      > => {

      const mutationOptions = getRegisterNotificationDeviceMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Deactivate one of the current user registered devices (idempotent)
 */
export const unregisterNotificationDevice = (
    deviceId: string,
 ) => {
      
      
      return mainInstance<NotificationDeviceMutationResponse>(
      {url: `/api/v1/notifications/devices/${deviceId}`, method: 'DELETE'
    },
      );
    }
  


export const getUnregisterNotificationDeviceMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof unregisterNotificationDevice>>, TError,{deviceId: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof unregisterNotificationDevice>>, TError,{deviceId: string}, TContext> => {

const mutationKey = ['unregisterNotificationDevice'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof unregisterNotificationDevice>>, {deviceId: string}> = (props) => {
          const {deviceId} = props ?? {};

          return  unregisterNotificationDevice(deviceId,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UnregisterNotificationDeviceMutationResult = NonNullable<Awaited<ReturnType<typeof unregisterNotificationDevice>>>
    
    export type UnregisterNotificationDeviceMutationError = ErrorResponse

    /**
 * @summary Deactivate one of the current user registered devices (idempotent)
 */
export const useUnregisterNotificationDevice = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof unregisterNotificationDevice>>, TError,{deviceId: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof unregisterNotificationDevice>>,
        TError,
        {deviceId: string},
        TContext
      > => {

      const mutationOptions = getUnregisterNotificationDeviceMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Notification preferences of the current user (defaults filled in)
 */
export const getNotificationPreferences = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationPreferencesResponse>(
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
 * @summary Notification preferences of the current user (defaults filled in)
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
 * @summary Update push preferences of the current user (in-app always on)
 */
export const updateNotificationPreferences = (
    notificationPreferencesUpdateBody: NotificationPreferencesUpdateBody,
 ) => {
      
      
      return mainInstance<NotificationPreferencesResponse>(
      {url: `/api/v1/notifications/preferences`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: notificationPreferencesUpdateBody
    },
      );
    }
  


export const getUpdateNotificationPreferencesMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateNotificationPreferences>>, TError,{data: NotificationPreferencesUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateNotificationPreferences>>, TError,{data: NotificationPreferencesUpdateBody}, TContext> => {

const mutationKey = ['updateNotificationPreferences'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateNotificationPreferences>>, {data: NotificationPreferencesUpdateBody}> = (props) => {
          const {data} = props ?? {};

          return  updateNotificationPreferences(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateNotificationPreferencesMutationResult = NonNullable<Awaited<ReturnType<typeof updateNotificationPreferences>>>
    export type UpdateNotificationPreferencesMutationBody = NotificationPreferencesUpdateBody
    export type UpdateNotificationPreferencesMutationError = ErrorResponse

    /**
 * @summary Update push preferences of the current user (in-app always on)
 */
export const useUpdateNotificationPreferences = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateNotificationPreferences>>, TError,{data: NotificationPreferencesUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateNotificationPreferences>>,
        TError,
        {data: NotificationPreferencesUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateNotificationPreferencesMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Count active accounts per role cohort for a platform broadcast (Admin only)
 */
export const previewPlatformNotificationAudience = (
    notificationPlatformPreviewBody: NotificationPlatformPreviewBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationPlatformPreviewResponse>(
      {url: `/api/v1/admin/notifications/platform/preview`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: notificationPlatformPreviewBody, signal
    },
      );
    }
  


export const getPreviewPlatformNotificationAudienceMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof previewPlatformNotificationAudience>>, TError,{data: NotificationPlatformPreviewBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof previewPlatformNotificationAudience>>, TError,{data: NotificationPlatformPreviewBody}, TContext> => {

const mutationKey = ['previewPlatformNotificationAudience'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof previewPlatformNotificationAudience>>, {data: NotificationPlatformPreviewBody}> = (props) => {
          const {data} = props ?? {};

          return  previewPlatformNotificationAudience(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type PreviewPlatformNotificationAudienceMutationResult = NonNullable<Awaited<ReturnType<typeof previewPlatformNotificationAudience>>>
    export type PreviewPlatformNotificationAudienceMutationBody = NotificationPlatformPreviewBody
    export type PreviewPlatformNotificationAudienceMutationError = ErrorResponse

    /**
 * @summary Count active accounts per role cohort for a platform broadcast (Admin only)
 */
export const usePreviewPlatformNotificationAudience = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof previewPlatformNotificationAudience>>, TError,{data: NotificationPlatformPreviewBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof previewPlatformNotificationAudience>>,
        TError,
        {data: NotificationPlatformPreviewBody},
        TContext
      > => {

      const mutationOptions = getPreviewPlatformNotificationAudienceMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Create a platform campaign for role cohorts (Admin only)
 */
export const createPlatformNotification = (
    notificationPlatformCreateBody: NotificationPlatformCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationCreateResponse>(
      {url: `/api/v1/admin/notifications/platform`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: notificationPlatformCreateBody, signal
    },
      );
    }
  


export const getCreatePlatformNotificationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPlatformNotification>>, TError,{data: NotificationPlatformCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createPlatformNotification>>, TError,{data: NotificationPlatformCreateBody}, TContext> => {

const mutationKey = ['createPlatformNotification'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createPlatformNotification>>, {data: NotificationPlatformCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createPlatformNotification(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreatePlatformNotificationMutationResult = NonNullable<Awaited<ReturnType<typeof createPlatformNotification>>>
    export type CreatePlatformNotificationMutationBody = NotificationPlatformCreateBody
    export type CreatePlatformNotificationMutationError = ErrorResponse

    /**
 * @summary Create a platform campaign for role cohorts (Admin only)
 */
export const useCreatePlatformNotification = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPlatformNotification>>, TError,{data: NotificationPlatformCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createPlatformNotification>>,
        TError,
        {data: NotificationPlatformCreateBody},
        TContext
      > => {

      const mutationOptions = getCreatePlatformNotificationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Platform campaign history (Admin only; never mixed with property history)
 */
export const getPlatformNotificationHistory = (
    params?: GetPlatformNotificationHistoryParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationHistoryResponse>(
      {url: `/api/v1/admin/notifications/platform/history`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetPlatformNotificationHistoryQueryKey = (params?: GetPlatformNotificationHistoryParams,) => {
    return [
    `/api/v1/admin/notifications/platform/history`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetPlatformNotificationHistoryQueryOptions = <TData = Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError = ErrorResponse>(params?: GetPlatformNotificationHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPlatformNotificationHistoryQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPlatformNotificationHistory>>> = ({ signal }) => getPlatformNotificationHistory(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPlatformNotificationHistoryQueryResult = NonNullable<Awaited<ReturnType<typeof getPlatformNotificationHistory>>>
export type GetPlatformNotificationHistoryQueryError = ErrorResponse


export function useGetPlatformNotificationHistory<TData = Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError = ErrorResponse>(
 params: undefined |  GetPlatformNotificationHistoryParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPlatformNotificationHistory>>,
          TError,
          Awaited<ReturnType<typeof getPlatformNotificationHistory>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPlatformNotificationHistory<TData = Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError = ErrorResponse>(
 params?: GetPlatformNotificationHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPlatformNotificationHistory>>,
          TError,
          Awaited<ReturnType<typeof getPlatformNotificationHistory>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPlatformNotificationHistory<TData = Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError = ErrorResponse>(
 params?: GetPlatformNotificationHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Platform campaign history (Admin only; never mixed with property history)
 */

export function useGetPlatformNotificationHistory<TData = Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError = ErrorResponse>(
 params?: GetPlatformNotificationHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPlatformNotificationHistory>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPlatformNotificationHistoryQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Cancel a scheduled platform campaign before delivery starts (Admin only)
 */
export const cancelPlatformNotification = (
    campaignId: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<NotificationCreateResponse>(
      {url: `/api/v1/admin/notifications/platform/${campaignId}/cancel`, method: 'POST', signal
    },
      );
    }
  


export const getCancelPlatformNotificationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelPlatformNotification>>, TError,{campaignId: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof cancelPlatformNotification>>, TError,{campaignId: string}, TContext> => {

const mutationKey = ['cancelPlatformNotification'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof cancelPlatformNotification>>, {campaignId: string}> = (props) => {
          const {campaignId} = props ?? {};

          return  cancelPlatformNotification(campaignId,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CancelPlatformNotificationMutationResult = NonNullable<Awaited<ReturnType<typeof cancelPlatformNotification>>>
    
    export type CancelPlatformNotificationMutationError = ErrorResponse

    /**
 * @summary Cancel a scheduled platform campaign before delivery starts (Admin only)
 */
export const useCancelPlatformNotification = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelPlatformNotification>>, TError,{campaignId: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof cancelPlatformNotification>>,
        TError,
        {campaignId: string},
        TContext
      > => {

      const mutationOptions = getCancelPlatformNotificationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    