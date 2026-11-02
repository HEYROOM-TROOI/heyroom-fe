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
  GetPublicPostsParams,
  PublicPostDetailResponse,
  PublicPostListResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List approved, published editorial posts (no authentication)
 */
export const getPublicPosts = (
    params?: GetPublicPostsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PublicPostListResponse>(
      {url: `/api/v1/public/posts`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetPublicPostsQueryKey = (params?: GetPublicPostsParams,) => {
    return [
    `/api/v1/public/posts`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetPublicPostsQueryOptions = <TData = Awaited<ReturnType<typeof getPublicPosts>>, TError = ErrorResponse>(params?: GetPublicPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPosts>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublicPostsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublicPosts>>> = ({ signal }) => getPublicPosts(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublicPosts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublicPostsQueryResult = NonNullable<Awaited<ReturnType<typeof getPublicPosts>>>
export type GetPublicPostsQueryError = ErrorResponse


export function useGetPublicPosts<TData = Awaited<ReturnType<typeof getPublicPosts>>, TError = ErrorResponse>(
 params: undefined |  GetPublicPostsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPosts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicPosts>>,
          TError,
          Awaited<ReturnType<typeof getPublicPosts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicPosts<TData = Awaited<ReturnType<typeof getPublicPosts>>, TError = ErrorResponse>(
 params?: GetPublicPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPosts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicPosts>>,
          TError,
          Awaited<ReturnType<typeof getPublicPosts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicPosts<TData = Awaited<ReturnType<typeof getPublicPosts>>, TError = ErrorResponse>(
 params?: GetPublicPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPosts>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List approved, published editorial posts (no authentication)
 */

export function useGetPublicPosts<TData = Awaited<ReturnType<typeof getPublicPosts>>, TError = ErrorResponse>(
 params?: GetPublicPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPosts>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublicPostsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Read one published editorial post by slug (drafts and private posts return 404)
 */
export const getPublicPostBySlug = (
    slug: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PublicPostDetailResponse>(
      {url: `/api/v1/public/posts/${slug}`, method: 'GET', signal
    },
      );
    }
  



export const getGetPublicPostBySlugQueryKey = (slug?: string,) => {
    return [
    `/api/v1/public/posts/${slug}`
    ] as const;
    }

    
export const getGetPublicPostBySlugQueryOptions = <TData = Awaited<ReturnType<typeof getPublicPostBySlug>>, TError = ErrorResponse>(slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostBySlug>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublicPostBySlugQueryKey(slug);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublicPostBySlug>>> = ({ signal }) => getPublicPostBySlug(slug, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(slug), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublicPostBySlug>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublicPostBySlugQueryResult = NonNullable<Awaited<ReturnType<typeof getPublicPostBySlug>>>
export type GetPublicPostBySlugQueryError = ErrorResponse


export function useGetPublicPostBySlug<TData = Awaited<ReturnType<typeof getPublicPostBySlug>>, TError = ErrorResponse>(
 slug: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostBySlug>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicPostBySlug>>,
          TError,
          Awaited<ReturnType<typeof getPublicPostBySlug>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicPostBySlug<TData = Awaited<ReturnType<typeof getPublicPostBySlug>>, TError = ErrorResponse>(
 slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostBySlug>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicPostBySlug>>,
          TError,
          Awaited<ReturnType<typeof getPublicPostBySlug>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicPostBySlug<TData = Awaited<ReturnType<typeof getPublicPostBySlug>>, TError = ErrorResponse>(
 slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostBySlug>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Read one published editorial post by slug (drafts and private posts return 404)
 */

export function useGetPublicPostBySlug<TData = Awaited<ReturnType<typeof getPublicPostBySlug>>, TError = ErrorResponse>(
 slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostBySlug>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublicPostBySlugQueryOptions(slug,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Stream the cover image of a published post
 */
export const getPublicPostMedia = (
    slug: string,
    fileId: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<Blob>(
      {url: `/api/v1/public/posts/${slug}/media/${fileId}`, method: 'GET',
        responseType: 'blob', signal
    },
      );
    }
  



export const getGetPublicPostMediaQueryKey = (slug?: string,
    fileId?: string,) => {
    return [
    `/api/v1/public/posts/${slug}/media/${fileId}`
    ] as const;
    }

    
export const getGetPublicPostMediaQueryOptions = <TData = Awaited<ReturnType<typeof getPublicPostMedia>>, TError = void | ErrorResponse>(slug: string,
    fileId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostMedia>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublicPostMediaQueryKey(slug,fileId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublicPostMedia>>> = ({ signal }) => getPublicPostMedia(slug,fileId, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(slug && fileId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublicPostMedia>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublicPostMediaQueryResult = NonNullable<Awaited<ReturnType<typeof getPublicPostMedia>>>
export type GetPublicPostMediaQueryError = void | ErrorResponse


export function useGetPublicPostMedia<TData = Awaited<ReturnType<typeof getPublicPostMedia>>, TError = void | ErrorResponse>(
 slug: string,
    fileId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostMedia>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicPostMedia>>,
          TError,
          Awaited<ReturnType<typeof getPublicPostMedia>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicPostMedia<TData = Awaited<ReturnType<typeof getPublicPostMedia>>, TError = void | ErrorResponse>(
 slug: string,
    fileId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostMedia>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicPostMedia>>,
          TError,
          Awaited<ReturnType<typeof getPublicPostMedia>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicPostMedia<TData = Awaited<ReturnType<typeof getPublicPostMedia>>, TError = void | ErrorResponse>(
 slug: string,
    fileId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostMedia>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Stream the cover image of a published post
 */

export function useGetPublicPostMedia<TData = Awaited<ReturnType<typeof getPublicPostMedia>>, TError = void | ErrorResponse>(
 slug: string,
    fileId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicPostMedia>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublicPostMediaQueryOptions(slug,fileId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




