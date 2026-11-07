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
  GetPublicListingsParams,
  PublicListingRecommendationsBody,
  PublicListingRecommendationsResponse,
  PublicPropertyDetailResponse,
  PublicPropertyInquiryCreateBody,
  PublicPropertyInquiryReceipt,
  PublicPropertyListResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List published property listings with publicly visible vacant rooms
 */
export const getPublicListings = (
    params?: GetPublicListingsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PublicPropertyListResponse>(
      {url: `/api/v1/public/listings`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetPublicListingsQueryKey = (params?: GetPublicListingsParams,) => {
    return [
    `/api/v1/public/listings`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetPublicListingsQueryOptions = <TData = Awaited<ReturnType<typeof getPublicListings>>, TError = ErrorResponse>(params?: GetPublicListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublicListingsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublicListings>>> = ({ signal }) => getPublicListings(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublicListings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublicListingsQueryResult = NonNullable<Awaited<ReturnType<typeof getPublicListings>>>
export type GetPublicListingsQueryError = ErrorResponse


export function useGetPublicListings<TData = Awaited<ReturnType<typeof getPublicListings>>, TError = ErrorResponse>(
 params: undefined |  GetPublicListingsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicListings>>,
          TError,
          Awaited<ReturnType<typeof getPublicListings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicListings<TData = Awaited<ReturnType<typeof getPublicListings>>, TError = ErrorResponse>(
 params?: GetPublicListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicListings>>,
          TError,
          Awaited<ReturnType<typeof getPublicListings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicListings<TData = Awaited<ReturnType<typeof getPublicListings>>, TError = ErrorResponse>(
 params?: GetPublicListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List published property listings with publicly visible vacant rooms
 */

export function useGetPublicListings<TData = Awaited<ReturnType<typeof getPublicListings>>, TError = ErrorResponse>(
 params?: GetPublicListingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListings>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublicListingsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Recommend published listings by distance and optional city
 */
export const getPublicListingRecommendations = (
    publicListingRecommendationsBody: PublicListingRecommendationsBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PublicListingRecommendationsResponse>(
      {url: `/api/v1/public/listings/recommendations`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: publicListingRecommendationsBody, signal
    },
      );
    }
  


export const getGetPublicListingRecommendationsMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof getPublicListingRecommendations>>, TError,{data: PublicListingRecommendationsBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof getPublicListingRecommendations>>, TError,{data: PublicListingRecommendationsBody}, TContext> => {

const mutationKey = ['getPublicListingRecommendations'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof getPublicListingRecommendations>>, {data: PublicListingRecommendationsBody}> = (props) => {
          const {data} = props ?? {};

          return  getPublicListingRecommendations(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type GetPublicListingRecommendationsMutationResult = NonNullable<Awaited<ReturnType<typeof getPublicListingRecommendations>>>
    export type GetPublicListingRecommendationsMutationBody = PublicListingRecommendationsBody
    export type GetPublicListingRecommendationsMutationError = ErrorResponse

    /**
 * @summary Recommend published listings by distance and optional city
 */
export const useGetPublicListingRecommendations = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof getPublicListingRecommendations>>, TError,{data: PublicListingRecommendationsBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof getPublicListingRecommendations>>,
        TError,
        {data: PublicListingRecommendationsBody},
        TContext
      > => {

      const mutationOptions = getGetPublicListingRecommendationsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get a published listing and its public media
 */
export const getPublicListingBySlug = (
    slug: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PublicPropertyDetailResponse>(
      {url: `/api/v1/public/listings/${slug}`, method: 'GET', signal
    },
      );
    }
  



export const getGetPublicListingBySlugQueryKey = (slug?: string,) => {
    return [
    `/api/v1/public/listings/${slug}`
    ] as const;
    }

    
export const getGetPublicListingBySlugQueryOptions = <TData = Awaited<ReturnType<typeof getPublicListingBySlug>>, TError = ErrorResponse>(slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingBySlug>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublicListingBySlugQueryKey(slug);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublicListingBySlug>>> = ({ signal }) => getPublicListingBySlug(slug, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(slug), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublicListingBySlug>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublicListingBySlugQueryResult = NonNullable<Awaited<ReturnType<typeof getPublicListingBySlug>>>
export type GetPublicListingBySlugQueryError = ErrorResponse


export function useGetPublicListingBySlug<TData = Awaited<ReturnType<typeof getPublicListingBySlug>>, TError = ErrorResponse>(
 slug: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingBySlug>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicListingBySlug>>,
          TError,
          Awaited<ReturnType<typeof getPublicListingBySlug>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicListingBySlug<TData = Awaited<ReturnType<typeof getPublicListingBySlug>>, TError = ErrorResponse>(
 slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingBySlug>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicListingBySlug>>,
          TError,
          Awaited<ReturnType<typeof getPublicListingBySlug>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicListingBySlug<TData = Awaited<ReturnType<typeof getPublicListingBySlug>>, TError = ErrorResponse>(
 slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingBySlug>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get a published listing and its public media
 */

export function useGetPublicListingBySlug<TData = Awaited<ReturnType<typeof getPublicListingBySlug>>, TError = ErrorResponse>(
 slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingBySlug>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublicListingBySlugQueryOptions(slug,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Stream media attached to a published listing
 */
export const getPublicListingMedia = (
    slug: string,
    fileId: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<Blob>(
      {url: `/api/v1/public/listings/${slug}/media/${fileId}`, method: 'GET',
        responseType: 'blob', signal
    },
      );
    }
  



export const getGetPublicListingMediaQueryKey = (slug?: string,
    fileId?: string,) => {
    return [
    `/api/v1/public/listings/${slug}/media/${fileId}`
    ] as const;
    }

    
export const getGetPublicListingMediaQueryOptions = <TData = Awaited<ReturnType<typeof getPublicListingMedia>>, TError = void | ErrorResponse>(slug: string,
    fileId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingMedia>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublicListingMediaQueryKey(slug,fileId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublicListingMedia>>> = ({ signal }) => getPublicListingMedia(slug,fileId, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(slug && fileId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublicListingMedia>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublicListingMediaQueryResult = NonNullable<Awaited<ReturnType<typeof getPublicListingMedia>>>
export type GetPublicListingMediaQueryError = void | ErrorResponse


export function useGetPublicListingMedia<TData = Awaited<ReturnType<typeof getPublicListingMedia>>, TError = void | ErrorResponse>(
 slug: string,
    fileId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingMedia>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicListingMedia>>,
          TError,
          Awaited<ReturnType<typeof getPublicListingMedia>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicListingMedia<TData = Awaited<ReturnType<typeof getPublicListingMedia>>, TError = void | ErrorResponse>(
 slug: string,
    fileId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingMedia>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicListingMedia>>,
          TError,
          Awaited<ReturnType<typeof getPublicListingMedia>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicListingMedia<TData = Awaited<ReturnType<typeof getPublicListingMedia>>, TError = void | ErrorResponse>(
 slug: string,
    fileId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingMedia>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Stream media attached to a published listing
 */

export function useGetPublicListingMedia<TData = Awaited<ReturnType<typeof getPublicListingMedia>>, TError = void | ErrorResponse>(
 slug: string,
    fileId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicListingMedia>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublicListingMediaQueryOptions(slug,fileId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Authenticated user requests a property viewing or rental follow-up
 */
export const createPublicPropertyInquiry = (
    publicPropertyInquiryCreateBody: PublicPropertyInquiryCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PublicPropertyInquiryReceipt>(
      {url: `/api/v1/public/property-inquiries`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: publicPropertyInquiryCreateBody, signal
    },
      );
    }
  


export const getCreatePublicPropertyInquiryMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPublicPropertyInquiry>>, TError,{data: PublicPropertyInquiryCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createPublicPropertyInquiry>>, TError,{data: PublicPropertyInquiryCreateBody}, TContext> => {

const mutationKey = ['createPublicPropertyInquiry'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createPublicPropertyInquiry>>, {data: PublicPropertyInquiryCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createPublicPropertyInquiry(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreatePublicPropertyInquiryMutationResult = NonNullable<Awaited<ReturnType<typeof createPublicPropertyInquiry>>>
    export type CreatePublicPropertyInquiryMutationBody = PublicPropertyInquiryCreateBody
    export type CreatePublicPropertyInquiryMutationError = ErrorResponse

    /**
 * @summary Authenticated user requests a property viewing or rental follow-up
 */
export const useCreatePublicPropertyInquiry = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPublicPropertyInquiry>>, TError,{data: PublicPropertyInquiryCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createPublicPropertyInquiry>>,
        TError,
        {data: PublicPropertyInquiryCreateBody},
        TContext
      > => {

      const mutationOptions = getCreatePublicPropertyInquiryMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    