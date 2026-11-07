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
  GetVietmapAddressPlaceParams,
  GetVietmapAddressSuggestionsParams,
  VietmapAutocompleteResponse,
  VietmapPlaceResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Suggest Vietnamese addresses using VIETMAP Autocomplete v4
 */
export const getVietmapAddressSuggestions = (
    params: GetVietmapAddressSuggestionsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<VietmapAutocompleteResponse>(
      {url: `/api/v1/maps/vietmap/autocomplete`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetVietmapAddressSuggestionsQueryKey = (params?: GetVietmapAddressSuggestionsParams,) => {
    return [
    `/api/v1/maps/vietmap/autocomplete`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetVietmapAddressSuggestionsQueryOptions = <TData = Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError = ErrorResponse>(params: GetVietmapAddressSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetVietmapAddressSuggestionsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getVietmapAddressSuggestions>>> = ({ signal }) => getVietmapAddressSuggestions(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetVietmapAddressSuggestionsQueryResult = NonNullable<Awaited<ReturnType<typeof getVietmapAddressSuggestions>>>
export type GetVietmapAddressSuggestionsQueryError = ErrorResponse


export function useGetVietmapAddressSuggestions<TData = Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError = ErrorResponse>(
 params: GetVietmapAddressSuggestionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getVietmapAddressSuggestions>>,
          TError,
          Awaited<ReturnType<typeof getVietmapAddressSuggestions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetVietmapAddressSuggestions<TData = Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError = ErrorResponse>(
 params: GetVietmapAddressSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getVietmapAddressSuggestions>>,
          TError,
          Awaited<ReturnType<typeof getVietmapAddressSuggestions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetVietmapAddressSuggestions<TData = Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError = ErrorResponse>(
 params: GetVietmapAddressSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Suggest Vietnamese addresses using VIETMAP Autocomplete v4
 */

export function useGetVietmapAddressSuggestions<TData = Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError = ErrorResponse>(
 params: GetVietmapAddressSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressSuggestions>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetVietmapAddressSuggestionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Resolve a selected VIETMAP place reference to address fields and coordinates
 */
export const getVietmapAddressPlace = (
    params: GetVietmapAddressPlaceParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<VietmapPlaceResponse>(
      {url: `/api/v1/maps/vietmap/place`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetVietmapAddressPlaceQueryKey = (params?: GetVietmapAddressPlaceParams,) => {
    return [
    `/api/v1/maps/vietmap/place`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetVietmapAddressPlaceQueryOptions = <TData = Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError = ErrorResponse>(params: GetVietmapAddressPlaceParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetVietmapAddressPlaceQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getVietmapAddressPlace>>> = ({ signal }) => getVietmapAddressPlace(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetVietmapAddressPlaceQueryResult = NonNullable<Awaited<ReturnType<typeof getVietmapAddressPlace>>>
export type GetVietmapAddressPlaceQueryError = ErrorResponse


export function useGetVietmapAddressPlace<TData = Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError = ErrorResponse>(
 params: GetVietmapAddressPlaceParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getVietmapAddressPlace>>,
          TError,
          Awaited<ReturnType<typeof getVietmapAddressPlace>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetVietmapAddressPlace<TData = Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError = ErrorResponse>(
 params: GetVietmapAddressPlaceParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getVietmapAddressPlace>>,
          TError,
          Awaited<ReturnType<typeof getVietmapAddressPlace>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetVietmapAddressPlace<TData = Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError = ErrorResponse>(
 params: GetVietmapAddressPlaceParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Resolve a selected VIETMAP place reference to address fields and coordinates
 */

export function useGetVietmapAddressPlace<TData = Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError = ErrorResponse>(
 params: GetVietmapAddressPlaceParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getVietmapAddressPlace>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetVietmapAddressPlaceQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




