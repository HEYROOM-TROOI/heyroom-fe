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
  ListRoomCheckoutRequestsParams,
  RoomCheckoutRequestApproveBody,
  RoomCheckoutRequestCreateBody,
  RoomCheckoutRequestCreateResponse,
  RoomCheckoutRequestListResponse,
  RoomCheckoutRequestRejectBody,
  RoomCheckoutRequestResponse,
  RoomCheckoutRequestUpdateBody,
  RoomCheckoutRequestUpdateResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





export const createRoomCheckoutRequest = (
    roomCheckoutRequestCreateBody: RoomCheckoutRequestCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoomCheckoutRequestCreateResponse>(
      {url: `/api/v1/room-checkout-requests`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: roomCheckoutRequestCreateBody, signal
    },
      );
    }
  


export const getCreateRoomCheckoutRequestMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRoomCheckoutRequest>>, TError,{data: RoomCheckoutRequestCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createRoomCheckoutRequest>>, TError,{data: RoomCheckoutRequestCreateBody}, TContext> => {

const mutationKey = ['createRoomCheckoutRequest'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createRoomCheckoutRequest>>, {data: RoomCheckoutRequestCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createRoomCheckoutRequest(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateRoomCheckoutRequestMutationResult = NonNullable<Awaited<ReturnType<typeof createRoomCheckoutRequest>>>
    export type CreateRoomCheckoutRequestMutationBody = RoomCheckoutRequestCreateBody
    export type CreateRoomCheckoutRequestMutationError = void

    export const useCreateRoomCheckoutRequest = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRoomCheckoutRequest>>, TError,{data: RoomCheckoutRequestCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createRoomCheckoutRequest>>,
        TError,
        {data: RoomCheckoutRequestCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateRoomCheckoutRequestMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const listRoomCheckoutRequests = (
    params?: ListRoomCheckoutRequestsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoomCheckoutRequestListResponse>(
      {url: `/api/v1/room-checkout-requests`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListRoomCheckoutRequestsQueryKey = (params?: ListRoomCheckoutRequestsParams,) => {
    return [
    `/api/v1/room-checkout-requests`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListRoomCheckoutRequestsQueryOptions = <TData = Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError = void>(params?: ListRoomCheckoutRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListRoomCheckoutRequestsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listRoomCheckoutRequests>>> = ({ signal }) => listRoomCheckoutRequests(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListRoomCheckoutRequestsQueryResult = NonNullable<Awaited<ReturnType<typeof listRoomCheckoutRequests>>>
export type ListRoomCheckoutRequestsQueryError = void


export function useListRoomCheckoutRequests<TData = Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError = void>(
 params: undefined |  ListRoomCheckoutRequestsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listRoomCheckoutRequests>>,
          TError,
          Awaited<ReturnType<typeof listRoomCheckoutRequests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListRoomCheckoutRequests<TData = Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError = void>(
 params?: ListRoomCheckoutRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listRoomCheckoutRequests>>,
          TError,
          Awaited<ReturnType<typeof listRoomCheckoutRequests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListRoomCheckoutRequests<TData = Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError = void>(
 params?: ListRoomCheckoutRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useListRoomCheckoutRequests<TData = Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError = void>(
 params?: ListRoomCheckoutRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRoomCheckoutRequests>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListRoomCheckoutRequestsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const getRoomCheckoutRequest = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoomCheckoutRequestResponse>(
      {url: `/api/v1/room-checkout-requests/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetRoomCheckoutRequestQueryKey = (id?: string,) => {
    return [
    `/api/v1/room-checkout-requests/${id}`
    ] as const;
    }

    
export const getGetRoomCheckoutRequestQueryOptions = <TData = Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRoomCheckoutRequestQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRoomCheckoutRequest>>> = ({ signal }) => getRoomCheckoutRequest(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRoomCheckoutRequestQueryResult = NonNullable<Awaited<ReturnType<typeof getRoomCheckoutRequest>>>
export type GetRoomCheckoutRequestQueryError = void


export function useGetRoomCheckoutRequest<TData = Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRoomCheckoutRequest>>,
          TError,
          Awaited<ReturnType<typeof getRoomCheckoutRequest>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRoomCheckoutRequest<TData = Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRoomCheckoutRequest>>,
          TError,
          Awaited<ReturnType<typeof getRoomCheckoutRequest>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRoomCheckoutRequest<TData = Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useGetRoomCheckoutRequest<TData = Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomCheckoutRequest>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetRoomCheckoutRequestQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const updateRoomCheckoutRequest = (
    id: string,
    roomCheckoutRequestUpdateBody: RoomCheckoutRequestUpdateBody,
 ) => {
      
      
      return mainInstance<RoomCheckoutRequestUpdateResponse>(
      {url: `/api/v1/room-checkout-requests/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: roomCheckoutRequestUpdateBody
    },
      );
    }
  


export const getUpdateRoomCheckoutRequestMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRoomCheckoutRequest>>, TError,{id: string;data: RoomCheckoutRequestUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateRoomCheckoutRequest>>, TError,{id: string;data: RoomCheckoutRequestUpdateBody}, TContext> => {

const mutationKey = ['updateRoomCheckoutRequest'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateRoomCheckoutRequest>>, {id: string;data: RoomCheckoutRequestUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateRoomCheckoutRequest(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateRoomCheckoutRequestMutationResult = NonNullable<Awaited<ReturnType<typeof updateRoomCheckoutRequest>>>
    export type UpdateRoomCheckoutRequestMutationBody = RoomCheckoutRequestUpdateBody
    export type UpdateRoomCheckoutRequestMutationError = void

    export const useUpdateRoomCheckoutRequest = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRoomCheckoutRequest>>, TError,{id: string;data: RoomCheckoutRequestUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateRoomCheckoutRequest>>,
        TError,
        {id: string;data: RoomCheckoutRequestUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateRoomCheckoutRequestMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const approveRoomCheckoutRequest = (
    id: string,
    roomCheckoutRequestApproveBody?: RoomCheckoutRequestApproveBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoomCheckoutRequestResponse>(
      {url: `/api/v1/room-checkout-requests/${id}/approve`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: roomCheckoutRequestApproveBody, signal
    },
      );
    }
  


export const getApproveRoomCheckoutRequestMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof approveRoomCheckoutRequest>>, TError,{id: string;data: RoomCheckoutRequestApproveBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof approveRoomCheckoutRequest>>, TError,{id: string;data: RoomCheckoutRequestApproveBody}, TContext> => {

const mutationKey = ['approveRoomCheckoutRequest'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof approveRoomCheckoutRequest>>, {id: string;data: RoomCheckoutRequestApproveBody}> = (props) => {
          const {id,data} = props ?? {};

          return  approveRoomCheckoutRequest(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ApproveRoomCheckoutRequestMutationResult = NonNullable<Awaited<ReturnType<typeof approveRoomCheckoutRequest>>>
    export type ApproveRoomCheckoutRequestMutationBody = RoomCheckoutRequestApproveBody
    export type ApproveRoomCheckoutRequestMutationError = void

    export const useApproveRoomCheckoutRequest = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof approveRoomCheckoutRequest>>, TError,{id: string;data: RoomCheckoutRequestApproveBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof approveRoomCheckoutRequest>>,
        TError,
        {id: string;data: RoomCheckoutRequestApproveBody},
        TContext
      > => {

      const mutationOptions = getApproveRoomCheckoutRequestMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const rejectRoomCheckoutRequest = (
    id: string,
    roomCheckoutRequestRejectBody: RoomCheckoutRequestRejectBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoomCheckoutRequestResponse>(
      {url: `/api/v1/room-checkout-requests/${id}/reject`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: roomCheckoutRequestRejectBody, signal
    },
      );
    }
  


export const getRejectRoomCheckoutRequestMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof rejectRoomCheckoutRequest>>, TError,{id: string;data: RoomCheckoutRequestRejectBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof rejectRoomCheckoutRequest>>, TError,{id: string;data: RoomCheckoutRequestRejectBody}, TContext> => {

const mutationKey = ['rejectRoomCheckoutRequest'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof rejectRoomCheckoutRequest>>, {id: string;data: RoomCheckoutRequestRejectBody}> = (props) => {
          const {id,data} = props ?? {};

          return  rejectRoomCheckoutRequest(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RejectRoomCheckoutRequestMutationResult = NonNullable<Awaited<ReturnType<typeof rejectRoomCheckoutRequest>>>
    export type RejectRoomCheckoutRequestMutationBody = RoomCheckoutRequestRejectBody
    export type RejectRoomCheckoutRequestMutationError = void

    export const useRejectRoomCheckoutRequest = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof rejectRoomCheckoutRequest>>, TError,{id: string;data: RoomCheckoutRequestRejectBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof rejectRoomCheckoutRequest>>,
        TError,
        {id: string;data: RoomCheckoutRequestRejectBody},
        TContext
      > => {

      const mutationOptions = getRejectRoomCheckoutRequestMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    