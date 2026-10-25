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
  GetManagedPropertyListingsParams,
  ManagedPropertyListingCreateBody,
  ManagedPropertyListingListResponse,
  ManagedPropertyListingResponse,
  ManagedPropertyListingUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List property promotions in the current owner scope
 */
export const getManagedPropertyListings = (
    params?: GetManagedPropertyListingsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ManagedPropertyListingListResponse>(
      {url: `/api/v1/property-listings`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetManagedPropertyListingsQueryKey = (params?: GetManagedPropertyListingsParams,) => {
    return [
    `/api/v1/property-listings`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetManagedPropertyListingsQueryOptions = <TData = Awaited<ReturnType<typeof getManagedPropertyListings>>, TError = ErrorResponse>(params?: GetManagedPropertyListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetManagedPropertyListingsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getManagedPropertyListings>>> = ({ signal }) => getManagedPropertyListings(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetManagedPropertyListingsQueryResult = NonNullable<Awaited<ReturnType<typeof getManagedPropertyListings>>>
export type GetManagedPropertyListingsQueryError = ErrorResponse


export function useGetManagedPropertyListings<TData = Awaited<ReturnType<typeof getManagedPropertyListings>>, TError = ErrorResponse>(
 params: undefined |  GetManagedPropertyListingsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getManagedPropertyListings>>,
          TError,
          Awaited<ReturnType<typeof getManagedPropertyListings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetManagedPropertyListings<TData = Awaited<ReturnType<typeof getManagedPropertyListings>>, TError = ErrorResponse>(
 params?: GetManagedPropertyListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getManagedPropertyListings>>,
          TError,
          Awaited<ReturnType<typeof getManagedPropertyListings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetManagedPropertyListings<TData = Awaited<ReturnType<typeof getManagedPropertyListings>>, TError = ErrorResponse>(
 params?: GetManagedPropertyListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List property promotions in the current owner scope
 */

export function useGetManagedPropertyListings<TData = Awaited<ReturnType<typeof getManagedPropertyListings>>, TError = ErrorResponse>(
 params?: GetManagedPropertyListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListings>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetManagedPropertyListingsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create a draft or published property promotion
 */
export const createManagedPropertyListing = (
    managedPropertyListingCreateBody: ManagedPropertyListingCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ManagedPropertyListingResponse>(
      {url: `/api/v1/property-listings`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: managedPropertyListingCreateBody, signal
    },
      );
    }
  


export const getCreateManagedPropertyListingMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createManagedPropertyListing>>, TError,{data: ManagedPropertyListingCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createManagedPropertyListing>>, TError,{data: ManagedPropertyListingCreateBody}, TContext> => {

const mutationKey = ['createManagedPropertyListing'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createManagedPropertyListing>>, {data: ManagedPropertyListingCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createManagedPropertyListing(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateManagedPropertyListingMutationResult = NonNullable<Awaited<ReturnType<typeof createManagedPropertyListing>>>
    export type CreateManagedPropertyListingMutationBody = ManagedPropertyListingCreateBody
    export type CreateManagedPropertyListingMutationError = ErrorResponse

    /**
 * @summary Create a draft or published property promotion
 */
export const useCreateManagedPropertyListing = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createManagedPropertyListing>>, TError,{data: ManagedPropertyListingCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createManagedPropertyListing>>,
        TError,
        {data: ManagedPropertyListingCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateManagedPropertyListingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get a property promotion in the current owner scope
 */
export const getManagedPropertyListingById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ManagedPropertyListingResponse>(
      {url: `/api/v1/property-listings/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetManagedPropertyListingByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/property-listings/${id}`
    ] as const;
    }

    
export const getGetManagedPropertyListingByIdQueryOptions = <TData = Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetManagedPropertyListingByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getManagedPropertyListingById>>> = ({ signal }) => getManagedPropertyListingById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetManagedPropertyListingByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getManagedPropertyListingById>>>
export type GetManagedPropertyListingByIdQueryError = ErrorResponse


export function useGetManagedPropertyListingById<TData = Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getManagedPropertyListingById>>,
          TError,
          Awaited<ReturnType<typeof getManagedPropertyListingById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetManagedPropertyListingById<TData = Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getManagedPropertyListingById>>,
          TError,
          Awaited<ReturnType<typeof getManagedPropertyListingById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetManagedPropertyListingById<TData = Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get a property promotion in the current owner scope
 */

export function useGetManagedPropertyListingById<TData = Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getManagedPropertyListingById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetManagedPropertyListingByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Edit, publish, hide or archive a property promotion
 */
export const updateManagedPropertyListing = (
    id: string,
    managedPropertyListingUpdateBody: ManagedPropertyListingUpdateBody,
 ) => {
      
      
      return mainInstance<ManagedPropertyListingResponse>(
      {url: `/api/v1/property-listings/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: managedPropertyListingUpdateBody
    },
      );
    }
  


export const getUpdateManagedPropertyListingMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateManagedPropertyListing>>, TError,{id: string;data: ManagedPropertyListingUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateManagedPropertyListing>>, TError,{id: string;data: ManagedPropertyListingUpdateBody}, TContext> => {

const mutationKey = ['updateManagedPropertyListing'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateManagedPropertyListing>>, {id: string;data: ManagedPropertyListingUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateManagedPropertyListing(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateManagedPropertyListingMutationResult = NonNullable<Awaited<ReturnType<typeof updateManagedPropertyListing>>>
    export type UpdateManagedPropertyListingMutationBody = ManagedPropertyListingUpdateBody
    export type UpdateManagedPropertyListingMutationError = ErrorResponse

    /**
 * @summary Edit, publish, hide or archive a property promotion
 */
export const useUpdateManagedPropertyListing = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateManagedPropertyListing>>, TError,{id: string;data: ManagedPropertyListingUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateManagedPropertyListing>>,
        TError,
        {id: string;data: ManagedPropertyListingUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateManagedPropertyListingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    