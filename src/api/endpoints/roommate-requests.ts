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
  GetResidentRoommateRequestsParams,
  RoommateRequestCheckInBody,
  RoommateRequestCheckInResponse,
  RoommateRequestCreateBody,
  RoommateRequestListResponse,
  RoommateRequestRejectBody,
  RoommateRequestResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Create a roommate request
 */
export const createRoommateRequest = (
    roommateRequestCreateBody: RoommateRequestCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoommateRequestResponse>(
      {url: `/api/v1/roommate-requests`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: roommateRequestCreateBody, signal
    },
      );
    }
  


export const getCreateRoommateRequestMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRoommateRequest>>, TError,{data: RoommateRequestCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createRoommateRequest>>, TError,{data: RoommateRequestCreateBody}, TContext> => {

const mutationKey = ['createRoommateRequest'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createRoommateRequest>>, {data: RoommateRequestCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createRoommateRequest(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateRoommateRequestMutationResult = NonNullable<Awaited<ReturnType<typeof createRoommateRequest>>>
    export type CreateRoommateRequestMutationBody = RoommateRequestCreateBody
    export type CreateRoommateRequestMutationError = void

    /**
 * @summary Create a roommate request
 */
export const useCreateRoommateRequest = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRoommateRequest>>, TError,{data: RoommateRequestCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createRoommateRequest>>,
        TError,
        {data: RoommateRequestCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateRoommateRequestMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get roommate requests created by a resident
 */
export const getResidentRoommateRequests = (
    residentId: string,
    params?: GetResidentRoommateRequestsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoommateRequestListResponse>(
      {url: `/api/v1/residents/${residentId}/roommate-requests`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetResidentRoommateRequestsQueryKey = (residentId?: string,
    params?: GetResidentRoommateRequestsParams,) => {
    return [
    `/api/v1/residents/${residentId}/roommate-requests`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetResidentRoommateRequestsQueryOptions = <TData = Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError = void>(residentId: string,
    params?: GetResidentRoommateRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidentRoommateRequestsQueryKey(residentId,params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidentRoommateRequests>>> = ({ signal }) => getResidentRoommateRequests(residentId,params, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(residentId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidentRoommateRequestsQueryResult = NonNullable<Awaited<ReturnType<typeof getResidentRoommateRequests>>>
export type GetResidentRoommateRequestsQueryError = void


export function useGetResidentRoommateRequests<TData = Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError = void>(
 residentId: string,
    params: undefined |  GetResidentRoommateRequestsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentRoommateRequests>>,
          TError,
          Awaited<ReturnType<typeof getResidentRoommateRequests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentRoommateRequests<TData = Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError = void>(
 residentId: string,
    params?: GetResidentRoommateRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentRoommateRequests>>,
          TError,
          Awaited<ReturnType<typeof getResidentRoommateRequests>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentRoommateRequests<TData = Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError = void>(
 residentId: string,
    params?: GetResidentRoommateRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get roommate requests created by a resident
 */

export function useGetResidentRoommateRequests<TData = Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError = void>(
 residentId: string,
    params?: GetResidentRoommateRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommateRequests>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidentRoommateRequestsQueryOptions(residentId,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Get roommate request details
 */
export const getRoommateRequestDetail = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoommateRequestResponse>(
      {url: `/api/v1/roommate-requests/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetRoommateRequestDetailQueryKey = (id?: string,) => {
    return [
    `/api/v1/roommate-requests/${id}`
    ] as const;
    }

    
export const getGetRoommateRequestDetailQueryOptions = <TData = Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRoommateRequestDetailQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRoommateRequestDetail>>> = ({ signal }) => getRoommateRequestDetail(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRoommateRequestDetailQueryResult = NonNullable<Awaited<ReturnType<typeof getRoommateRequestDetail>>>
export type GetRoommateRequestDetailQueryError = void


export function useGetRoommateRequestDetail<TData = Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRoommateRequestDetail>>,
          TError,
          Awaited<ReturnType<typeof getRoommateRequestDetail>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRoommateRequestDetail<TData = Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRoommateRequestDetail>>,
          TError,
          Awaited<ReturnType<typeof getRoommateRequestDetail>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRoommateRequestDetail<TData = Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get roommate request details
 */

export function useGetRoommateRequestDetail<TData = Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoommateRequestDetail>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetRoommateRequestDetailQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Approve a roommate request
 */
export const approveRoommateRequest = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoommateRequestResponse>(
      {url: `/api/v1/roommate-requests/${id}/approve`, method: 'POST', signal
    },
      );
    }
  


export const getApproveRoommateRequestMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof approveRoommateRequest>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof approveRoommateRequest>>, TError,{id: string}, TContext> => {

const mutationKey = ['approveRoommateRequest'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof approveRoommateRequest>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  approveRoommateRequest(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ApproveRoommateRequestMutationResult = NonNullable<Awaited<ReturnType<typeof approveRoommateRequest>>>
    
    export type ApproveRoommateRequestMutationError = void

    /**
 * @summary Approve a roommate request
 */
export const useApproveRoommateRequest = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof approveRoommateRequest>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof approveRoommateRequest>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getApproveRoommateRequestMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Reject a roommate request
 */
export const rejectRoommateRequest = (
    id: string,
    roommateRequestRejectBody: RoommateRequestRejectBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoommateRequestResponse>(
      {url: `/api/v1/roommate-requests/${id}/reject`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: roommateRequestRejectBody, signal
    },
      );
    }
  


export const getRejectRoommateRequestMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof rejectRoommateRequest>>, TError,{id: string;data: RoommateRequestRejectBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof rejectRoommateRequest>>, TError,{id: string;data: RoommateRequestRejectBody}, TContext> => {

const mutationKey = ['rejectRoommateRequest'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof rejectRoommateRequest>>, {id: string;data: RoommateRequestRejectBody}> = (props) => {
          const {id,data} = props ?? {};

          return  rejectRoommateRequest(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RejectRoommateRequestMutationResult = NonNullable<Awaited<ReturnType<typeof rejectRoommateRequest>>>
    export type RejectRoommateRequestMutationBody = RoommateRequestRejectBody
    export type RejectRoommateRequestMutationError = void

    /**
 * @summary Reject a roommate request
 */
export const useRejectRoommateRequest = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof rejectRoommateRequest>>, TError,{id: string;data: RoommateRequestRejectBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof rejectRoommateRequest>>,
        TError,
        {id: string;data: RoommateRequestRejectBody},
        TContext
      > => {

      const mutationOptions = getRejectRoommateRequestMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Check in an approved roommate
 */
export const checkInRoommateRequest = (
    id: string,
    roommateRequestCheckInBody: RoommateRequestCheckInBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoommateRequestCheckInResponse>(
      {url: `/api/v1/roommate-requests/${id}/check-in`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: roommateRequestCheckInBody, signal
    },
      );
    }
  


export const getCheckInRoommateRequestMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof checkInRoommateRequest>>, TError,{id: string;data: RoommateRequestCheckInBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof checkInRoommateRequest>>, TError,{id: string;data: RoommateRequestCheckInBody}, TContext> => {

const mutationKey = ['checkInRoommateRequest'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof checkInRoommateRequest>>, {id: string;data: RoommateRequestCheckInBody}> = (props) => {
          const {id,data} = props ?? {};

          return  checkInRoommateRequest(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CheckInRoommateRequestMutationResult = NonNullable<Awaited<ReturnType<typeof checkInRoommateRequest>>>
    export type CheckInRoommateRequestMutationBody = RoommateRequestCheckInBody
    export type CheckInRoommateRequestMutationError = void

    /**
 * @summary Check in an approved roommate
 */
export const useCheckInRoommateRequest = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof checkInRoommateRequest>>, TError,{id: string;data: RoommateRequestCheckInBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof checkInRoommateRequest>>,
        TError,
        {id: string;data: RoommateRequestCheckInBody},
        TContext
      > => {

      const mutationOptions = getCheckInRoommateRequestMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    