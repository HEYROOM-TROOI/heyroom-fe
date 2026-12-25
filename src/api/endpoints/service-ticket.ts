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
  ListServiceTicketsParams,
  ServiceTicketCreateBody,
  ServiceTicketListResponse,
  ServiceTicketResponse,
  ServiceTicketUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary IoT / software tickets landlords sent to HeyRoom
 */
export const listServiceTickets = (
    params?: ListServiceTicketsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ServiceTicketListResponse>(
      {url: `/api/v1/service-tickets`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListServiceTicketsQueryKey = (params?: ListServiceTicketsParams,) => {
    return [
    `/api/v1/service-tickets`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListServiceTicketsQueryOptions = <TData = Awaited<ReturnType<typeof listServiceTickets>>, TError = ErrorResponse>(params?: ListServiceTicketsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceTickets>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListServiceTicketsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listServiceTickets>>> = ({ signal }) => listServiceTickets(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listServiceTickets>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListServiceTicketsQueryResult = NonNullable<Awaited<ReturnType<typeof listServiceTickets>>>
export type ListServiceTicketsQueryError = ErrorResponse


export function useListServiceTickets<TData = Awaited<ReturnType<typeof listServiceTickets>>, TError = ErrorResponse>(
 params: undefined |  ListServiceTicketsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceTickets>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listServiceTickets>>,
          TError,
          Awaited<ReturnType<typeof listServiceTickets>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListServiceTickets<TData = Awaited<ReturnType<typeof listServiceTickets>>, TError = ErrorResponse>(
 params?: ListServiceTicketsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceTickets>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listServiceTickets>>,
          TError,
          Awaited<ReturnType<typeof listServiceTickets>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListServiceTickets<TData = Awaited<ReturnType<typeof listServiceTickets>>, TError = ErrorResponse>(
 params?: ListServiceTicketsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceTickets>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary IoT / software tickets landlords sent to HeyRoom
 */

export function useListServiceTickets<TData = Awaited<ReturnType<typeof listServiceTickets>>, TError = ErrorResponse>(
 params?: ListServiceTicketsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceTickets>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListServiceTicketsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Landlord reports an IoT or software problem; opens its support chat
 */
export const createServiceTicket = (
    serviceTicketCreateBody: ServiceTicketCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ServiceTicketResponse>(
      {url: `/api/v1/service-tickets`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: serviceTicketCreateBody, signal
    },
      );
    }
  


export const getCreateServiceTicketMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createServiceTicket>>, TError,{data: ServiceTicketCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createServiceTicket>>, TError,{data: ServiceTicketCreateBody}, TContext> => {

const mutationKey = ['createServiceTicket'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createServiceTicket>>, {data: ServiceTicketCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createServiceTicket(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateServiceTicketMutationResult = NonNullable<Awaited<ReturnType<typeof createServiceTicket>>>
    export type CreateServiceTicketMutationBody = ServiceTicketCreateBody
    export type CreateServiceTicketMutationError = ErrorResponse

    /**
 * @summary Landlord reports an IoT or software problem; opens its support chat
 */
export const useCreateServiceTicket = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createServiceTicket>>, TError,{data: ServiceTicketCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createServiceTicket>>,
        TError,
        {data: ServiceTicketCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateServiceTicketMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Admin sets the priority or the HeyRoom technician
 */
export const updateServiceTicket = (
    id: string,
    serviceTicketUpdateBody: ServiceTicketUpdateBody,
 ) => {
      
      
      return mainInstance<ServiceTicketResponse>(
      {url: `/api/v1/service-tickets/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: serviceTicketUpdateBody
    },
      );
    }
  


export const getUpdateServiceTicketMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateServiceTicket>>, TError,{id: string;data: ServiceTicketUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateServiceTicket>>, TError,{id: string;data: ServiceTicketUpdateBody}, TContext> => {

const mutationKey = ['updateServiceTicket'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateServiceTicket>>, {id: string;data: ServiceTicketUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateServiceTicket(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateServiceTicketMutationResult = NonNullable<Awaited<ReturnType<typeof updateServiceTicket>>>
    export type UpdateServiceTicketMutationBody = ServiceTicketUpdateBody
    export type UpdateServiceTicketMutationError = ErrorResponse

    /**
 * @summary Admin sets the priority or the HeyRoom technician
 */
export const useUpdateServiceTicket = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateServiceTicket>>, TError,{id: string;data: ServiceTicketUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateServiceTicket>>,
        TError,
        {id: string;data: ServiceTicketUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateServiceTicketMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    