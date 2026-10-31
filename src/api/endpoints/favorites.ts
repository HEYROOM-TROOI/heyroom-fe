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
  FavoriteCreateBody,
  FavoriteListResponse,
  FavoriteMutationResponse,
  FavoriteStatusResponse,
  GetFavoriteListingsParams,
  GetFavoriteStatusesParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List the current user’s saved listings, newest first
 */
export const getFavoriteListings = (
    params?: GetFavoriteListingsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<FavoriteListResponse>(
      {url: `/api/v1/favorites`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetFavoriteListingsQueryKey = (params?: GetFavoriteListingsParams,) => {
    return [
    `/api/v1/favorites`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetFavoriteListingsQueryOptions = <TData = Awaited<ReturnType<typeof getFavoriteListings>>, TError = ErrorResponse>(params?: GetFavoriteListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteListings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetFavoriteListingsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getFavoriteListings>>> = ({ signal }) => getFavoriteListings(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getFavoriteListings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetFavoriteListingsQueryResult = NonNullable<Awaited<ReturnType<typeof getFavoriteListings>>>
export type GetFavoriteListingsQueryError = ErrorResponse


export function useGetFavoriteListings<TData = Awaited<ReturnType<typeof getFavoriteListings>>, TError = ErrorResponse>(
 params: undefined |  GetFavoriteListingsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteListings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFavoriteListings>>,
          TError,
          Awaited<ReturnType<typeof getFavoriteListings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFavoriteListings<TData = Awaited<ReturnType<typeof getFavoriteListings>>, TError = ErrorResponse>(
 params?: GetFavoriteListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteListings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFavoriteListings>>,
          TError,
          Awaited<ReturnType<typeof getFavoriteListings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFavoriteListings<TData = Awaited<ReturnType<typeof getFavoriteListings>>, TError = ErrorResponse>(
 params?: GetFavoriteListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteListings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List the current user’s saved listings, newest first
 */

export function useGetFavoriteListings<TData = Awaited<ReturnType<typeof getFavoriteListings>>, TError = ErrorResponse>(
 params?: GetFavoriteListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteListings>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetFavoriteListingsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Save a public listing for the current user (idempotent)
 */
export const createFavoriteListing = (
    favoriteCreateBody: FavoriteCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<FavoriteMutationResponse>(
      {url: `/api/v1/favorites`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: favoriteCreateBody, signal
    },
      );
    }
  


export const getCreateFavoriteListingMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createFavoriteListing>>, TError,{data: FavoriteCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createFavoriteListing>>, TError,{data: FavoriteCreateBody}, TContext> => {

const mutationKey = ['createFavoriteListing'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createFavoriteListing>>, {data: FavoriteCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createFavoriteListing(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateFavoriteListingMutationResult = NonNullable<Awaited<ReturnType<typeof createFavoriteListing>>>
    export type CreateFavoriteListingMutationBody = FavoriteCreateBody
    export type CreateFavoriteListingMutationError = ErrorResponse

    /**
 * @summary Save a public listing for the current user (idempotent)
 */
export const useCreateFavoriteListing = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createFavoriteListing>>, TError,{data: FavoriteCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createFavoriteListing>>,
        TError,
        {data: FavoriteCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateFavoriteListingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Batch favorite flags for the listings on the current page
 */
export const getFavoriteStatuses = (
    params: GetFavoriteStatusesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<FavoriteStatusResponse>(
      {url: `/api/v1/favorites/status`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetFavoriteStatusesQueryKey = (params?: GetFavoriteStatusesParams,) => {
    return [
    `/api/v1/favorites/status`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetFavoriteStatusesQueryOptions = <TData = Awaited<ReturnType<typeof getFavoriteStatuses>>, TError = ErrorResponse>(params: GetFavoriteStatusesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteStatuses>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetFavoriteStatusesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getFavoriteStatuses>>> = ({ signal }) => getFavoriteStatuses(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getFavoriteStatuses>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetFavoriteStatusesQueryResult = NonNullable<Awaited<ReturnType<typeof getFavoriteStatuses>>>
export type GetFavoriteStatusesQueryError = ErrorResponse


export function useGetFavoriteStatuses<TData = Awaited<ReturnType<typeof getFavoriteStatuses>>, TError = ErrorResponse>(
 params: GetFavoriteStatusesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteStatuses>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFavoriteStatuses>>,
          TError,
          Awaited<ReturnType<typeof getFavoriteStatuses>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFavoriteStatuses<TData = Awaited<ReturnType<typeof getFavoriteStatuses>>, TError = ErrorResponse>(
 params: GetFavoriteStatusesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteStatuses>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFavoriteStatuses>>,
          TError,
          Awaited<ReturnType<typeof getFavoriteStatuses>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFavoriteStatuses<TData = Awaited<ReturnType<typeof getFavoriteStatuses>>, TError = ErrorResponse>(
 params: GetFavoriteStatusesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteStatuses>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Batch favorite flags for the listings on the current page
 */

export function useGetFavoriteStatuses<TData = Awaited<ReturnType<typeof getFavoriteStatuses>>, TError = ErrorResponse>(
 params: GetFavoriteStatusesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFavoriteStatuses>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetFavoriteStatusesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Remove a saved listing for the current user (idempotent)
 */
export const deleteFavoriteListing = (
    listingId: string,
 ) => {
      
      
      return mainInstance<FavoriteMutationResponse>(
      {url: `/api/v1/favorites/${listingId}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteFavoriteListingMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteFavoriteListing>>, TError,{listingId: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteFavoriteListing>>, TError,{listingId: string}, TContext> => {

const mutationKey = ['deleteFavoriteListing'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteFavoriteListing>>, {listingId: string}> = (props) => {
          const {listingId} = props ?? {};

          return  deleteFavoriteListing(listingId,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteFavoriteListingMutationResult = NonNullable<Awaited<ReturnType<typeof deleteFavoriteListing>>>
    
    export type DeleteFavoriteListingMutationError = ErrorResponse

    /**
 * @summary Remove a saved listing for the current user (idempotent)
 */
export const useDeleteFavoriteListing = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteFavoriteListing>>, TError,{listingId: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteFavoriteListing>>,
        TError,
        {listingId: string},
        TContext
      > => {

      const mutationOptions = getDeleteFavoriteListingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    