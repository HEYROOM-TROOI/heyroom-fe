/* eslint-disable */
import {
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  ErrorResponse,
  GetMapAddressPlaceParams,
  GetMapAddressSuggestionsParams,
  MapAddressAutocompleteResponse,
  MapAddressPlaceResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Suggest Vietnamese addresses using TrackAsia Autocomplete v2
 */
export const getMapAddressSuggestions = (
    params: GetMapAddressSuggestionsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<MapAddressAutocompleteResponse>(
      {url: `/api/v1/maps/address/autocomplete`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetMapAddressSuggestionsQueryKey = (params?: GetMapAddressSuggestionsParams,) => {
    return [
    `/api/v1/maps/address/autocomplete`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetMapAddressSuggestionsQueryOptions = <TData = Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError = ErrorResponse>(params: GetMapAddressSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetMapAddressSuggestionsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getMapAddressSuggestions>>> = ({ signal }) => getMapAddressSuggestions(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetMapAddressSuggestionsQueryResult = NonNullable<Awaited<ReturnType<typeof getMapAddressSuggestions>>>
export type GetMapAddressSuggestionsQueryError = ErrorResponse


export function useGetMapAddressSuggestions<TData = Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError = ErrorResponse>(
 params: GetMapAddressSuggestionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMapAddressSuggestions>>,
          TError,
          Awaited<ReturnType<typeof getMapAddressSuggestions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMapAddressSuggestions<TData = Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError = ErrorResponse>(
 params: GetMapAddressSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMapAddressSuggestions>>,
          TError,
          Awaited<ReturnType<typeof getMapAddressSuggestions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMapAddressSuggestions<TData = Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError = ErrorResponse>(
 params: GetMapAddressSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Suggest Vietnamese addresses using TrackAsia Autocomplete v2
 */

export function useGetMapAddressSuggestions<TData = Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError = ErrorResponse>(
 params: GetMapAddressSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressSuggestions>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetMapAddressSuggestionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Resolve a selected TrackAsia place reference to address fields and coordinates
 */
export const getMapAddressPlace = (
    params: GetMapAddressPlaceParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<MapAddressPlaceResponse>(
      {url: `/api/v1/maps/address/place`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetMapAddressPlaceQueryKey = (params?: GetMapAddressPlaceParams,) => {
    return [
    `/api/v1/maps/address/place`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetMapAddressPlaceQueryOptions = <TData = Awaited<ReturnType<typeof getMapAddressPlace>>, TError = ErrorResponse>(params: GetMapAddressPlaceParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressPlace>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetMapAddressPlaceQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getMapAddressPlace>>> = ({ signal }) => getMapAddressPlace(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getMapAddressPlace>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetMapAddressPlaceQueryResult = NonNullable<Awaited<ReturnType<typeof getMapAddressPlace>>>
export type GetMapAddressPlaceQueryError = ErrorResponse


export function useGetMapAddressPlace<TData = Awaited<ReturnType<typeof getMapAddressPlace>>, TError = ErrorResponse>(
 params: GetMapAddressPlaceParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressPlace>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMapAddressPlace>>,
          TError,
          Awaited<ReturnType<typeof getMapAddressPlace>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMapAddressPlace<TData = Awaited<ReturnType<typeof getMapAddressPlace>>, TError = ErrorResponse>(
 params: GetMapAddressPlaceParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressPlace>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMapAddressPlace>>,
          TError,
          Awaited<ReturnType<typeof getMapAddressPlace>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMapAddressPlace<TData = Awaited<ReturnType<typeof getMapAddressPlace>>, TError = ErrorResponse>(
 params: GetMapAddressPlaceParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressPlace>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Resolve a selected TrackAsia place reference to address fields and coordinates
 */

export function useGetMapAddressPlace<TData = Awaited<ReturnType<typeof getMapAddressPlace>>, TError = ErrorResponse>(
 params: GetMapAddressPlaceParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMapAddressPlace>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetMapAddressPlaceQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




