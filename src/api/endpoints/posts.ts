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
  AdminPostListResponse,
  AdminPostReviewBody,
  AdminReviewQueueResponse,
  ErrorResponse,
  GetAdminPostReviewQueueParams,
  GetAdminPostsParams,
  GetMyPostsParams,
  PostDetailResponse,
  PostMineListResponse,
  PostMutationResponse,
  PostPatchBody,
  PostReviewDecisionResponse,
  PostWriteBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List the current owner’s own posts with moderation state
 */
export const getMyPosts = (
    params?: GetMyPostsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PostMineListResponse>(
      {url: `/api/v1/posts`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetMyPostsQueryKey = (params?: GetMyPostsParams,) => {
    return [
    `/api/v1/posts`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetMyPostsQueryOptions = <TData = Awaited<ReturnType<typeof getMyPosts>>, TError = ErrorResponse>(params?: GetMyPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPosts>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetMyPostsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getMyPosts>>> = ({ signal }) => getMyPosts(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getMyPosts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetMyPostsQueryResult = NonNullable<Awaited<ReturnType<typeof getMyPosts>>>
export type GetMyPostsQueryError = ErrorResponse


export function useGetMyPosts<TData = Awaited<ReturnType<typeof getMyPosts>>, TError = ErrorResponse>(
 params: undefined |  GetMyPostsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPosts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyPosts>>,
          TError,
          Awaited<ReturnType<typeof getMyPosts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMyPosts<TData = Awaited<ReturnType<typeof getMyPosts>>, TError = ErrorResponse>(
 params?: GetMyPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPosts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyPosts>>,
          TError,
          Awaited<ReturnType<typeof getMyPosts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMyPosts<TData = Awaited<ReturnType<typeof getMyPosts>>, TError = ErrorResponse>(
 params?: GetMyPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPosts>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List the current owner’s own posts with moderation state
 */

export function useGetMyPosts<TData = Awaited<ReturnType<typeof getMyPosts>>, TError = ErrorResponse>(
 params?: GetMyPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPosts>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetMyPostsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create a new editorial draft (never publishes directly)
 */
export const createPostDraft = (
    postWriteBody: PostWriteBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PostMutationResponse>(
      {url: `/api/v1/posts`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: postWriteBody, signal
    },
      );
    }
  


export const getCreatePostDraftMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPostDraft>>, TError,{data: PostWriteBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createPostDraft>>, TError,{data: PostWriteBody}, TContext> => {

const mutationKey = ['createPostDraft'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createPostDraft>>, {data: PostWriteBody}> = (props) => {
          const {data} = props ?? {};

          return  createPostDraft(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreatePostDraftMutationResult = NonNullable<Awaited<ReturnType<typeof createPostDraft>>>
    export type CreatePostDraftMutationBody = PostWriteBody
    export type CreatePostDraftMutationError = ErrorResponse

    /**
 * @summary Create a new editorial draft (never publishes directly)
 */
export const useCreatePostDraft = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPostDraft>>, TError,{data: PostWriteBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createPostDraft>>,
        TError,
        {data: PostWriteBody},
        TContext
      > => {

      const mutationOptions = getCreatePostDraftMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Read one own post including moderation feedback and pending revision
 */
export const getMyPostById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PostDetailResponse>(
      {url: `/api/v1/posts/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetMyPostByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/posts/${id}`
    ] as const;
    }

    
export const getGetMyPostByIdQueryOptions = <TData = Awaited<ReturnType<typeof getMyPostById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPostById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetMyPostByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getMyPostById>>> = ({ signal }) => getMyPostById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getMyPostById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetMyPostByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getMyPostById>>>
export type GetMyPostByIdQueryError = ErrorResponse


export function useGetMyPostById<TData = Awaited<ReturnType<typeof getMyPostById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPostById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyPostById>>,
          TError,
          Awaited<ReturnType<typeof getMyPostById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMyPostById<TData = Awaited<ReturnType<typeof getMyPostById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPostById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyPostById>>,
          TError,
          Awaited<ReturnType<typeof getMyPostById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMyPostById<TData = Awaited<ReturnType<typeof getMyPostById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPostById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Read one own post including moderation feedback and pending revision
 */

export function useGetMyPostById<TData = Awaited<ReturnType<typeof getMyPostById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPostById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetMyPostByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Edit a draft/changes-requested/rejected post in place, or stage a new revision for a published post
 */
export const updateMyPost = (
    id: string,
    postPatchBody: PostPatchBody,
 ) => {
      
      
      return mainInstance<PostMutationResponse>(
      {url: `/api/v1/posts/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: postPatchBody
    },
      );
    }
  


export const getUpdateMyPostMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateMyPost>>, TError,{id: string;data: PostPatchBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateMyPost>>, TError,{id: string;data: PostPatchBody}, TContext> => {

const mutationKey = ['updateMyPost'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateMyPost>>, {id: string;data: PostPatchBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateMyPost(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateMyPostMutationResult = NonNullable<Awaited<ReturnType<typeof updateMyPost>>>
    export type UpdateMyPostMutationBody = PostPatchBody
    export type UpdateMyPostMutationError = ErrorResponse

    /**
 * @summary Edit a draft/changes-requested/rejected post in place, or stage a new revision for a published post
 */
export const useUpdateMyPost = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateMyPost>>, TError,{id: string;data: PostPatchBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateMyPost>>,
        TError,
        {id: string;data: PostPatchBody},
        TContext
      > => {

      const mutationOptions = getUpdateMyPostMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Send a draft or a new revision into the moderation queue
 */
export const submitMyPost = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PostMutationResponse>(
      {url: `/api/v1/posts/${id}/submit`, method: 'POST', signal
    },
      );
    }
  


export const getSubmitMyPostMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitMyPost>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof submitMyPost>>, TError,{id: string}, TContext> => {

const mutationKey = ['submitMyPost'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof submitMyPost>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  submitMyPost(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type SubmitMyPostMutationResult = NonNullable<Awaited<ReturnType<typeof submitMyPost>>>
    
    export type SubmitMyPostMutationError = ErrorResponse

    /**
 * @summary Send a draft or a new revision into the moderation queue
 */
export const useSubmitMyPost = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitMyPost>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof submitMyPost>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getSubmitMyPostMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Take an own published post out of the public site
 */
export const archiveMyPost = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PostMutationResponse>(
      {url: `/api/v1/posts/${id}/archive`, method: 'POST', signal
    },
      );
    }
  


export const getArchiveMyPostMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof archiveMyPost>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof archiveMyPost>>, TError,{id: string}, TContext> => {

const mutationKey = ['archiveMyPost'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof archiveMyPost>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  archiveMyPost(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ArchiveMyPostMutationResult = NonNullable<Awaited<ReturnType<typeof archiveMyPost>>>
    
    export type ArchiveMyPostMutationError = ErrorResponse

    /**
 * @summary Take an own published post out of the public site
 */
export const useArchiveMyPost = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof archiveMyPost>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof archiveMyPost>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getArchiveMyPostMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary List all non-deleted posts for the admin post library
 */
export const getAdminPosts = (
    params?: GetAdminPostsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AdminPostListResponse>(
      {url: `/api/v1/admin/posts`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetAdminPostsQueryKey = (params?: GetAdminPostsParams,) => {
    return [
    `/api/v1/admin/posts`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetAdminPostsQueryOptions = <TData = Awaited<ReturnType<typeof getAdminPosts>>, TError = ErrorResponse>(params?: GetAdminPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPosts>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAdminPostsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAdminPosts>>> = ({ signal }) => getAdminPosts(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAdminPosts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAdminPostsQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminPosts>>>
export type GetAdminPostsQueryError = ErrorResponse


export function useGetAdminPosts<TData = Awaited<ReturnType<typeof getAdminPosts>>, TError = ErrorResponse>(
 params: undefined |  GetAdminPostsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPosts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminPosts>>,
          TError,
          Awaited<ReturnType<typeof getAdminPosts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAdminPosts<TData = Awaited<ReturnType<typeof getAdminPosts>>, TError = ErrorResponse>(
 params?: GetAdminPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPosts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminPosts>>,
          TError,
          Awaited<ReturnType<typeof getAdminPosts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAdminPosts<TData = Awaited<ReturnType<typeof getAdminPosts>>, TError = ErrorResponse>(
 params?: GetAdminPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPosts>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List all non-deleted posts for the admin post library
 */

export function useGetAdminPosts<TData = Awaited<ReturnType<typeof getAdminPosts>>, TError = ErrorResponse>(
 params?: GetAdminPostsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPosts>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAdminPostsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary List posts and revisions waiting for moderation
 */
export const getAdminPostReviewQueue = (
    params?: GetAdminPostReviewQueueParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AdminReviewQueueResponse>(
      {url: `/api/v1/admin/posts/review-queue`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetAdminPostReviewQueueQueryKey = (params?: GetAdminPostReviewQueueParams,) => {
    return [
    `/api/v1/admin/posts/review-queue`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetAdminPostReviewQueueQueryOptions = <TData = Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError = ErrorResponse>(params?: GetAdminPostReviewQueueParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAdminPostReviewQueueQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAdminPostReviewQueue>>> = ({ signal }) => getAdminPostReviewQueue(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAdminPostReviewQueueQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminPostReviewQueue>>>
export type GetAdminPostReviewQueueQueryError = ErrorResponse


export function useGetAdminPostReviewQueue<TData = Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError = ErrorResponse>(
 params: undefined |  GetAdminPostReviewQueueParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminPostReviewQueue>>,
          TError,
          Awaited<ReturnType<typeof getAdminPostReviewQueue>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAdminPostReviewQueue<TData = Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError = ErrorResponse>(
 params?: GetAdminPostReviewQueueParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminPostReviewQueue>>,
          TError,
          Awaited<ReturnType<typeof getAdminPostReviewQueue>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAdminPostReviewQueue<TData = Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError = ErrorResponse>(
 params?: GetAdminPostReviewQueueParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List posts and revisions waiting for moderation
 */

export function useGetAdminPostReviewQueue<TData = Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError = ErrorResponse>(
 params?: GetAdminPostReviewQueueParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostReviewQueue>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAdminPostReviewQueueQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Read one post as an admin, including the pending revision for comparison
 */
export const getAdminPostById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PostDetailResponse>(
      {url: `/api/v1/admin/posts/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetAdminPostByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/admin/posts/${id}`
    ] as const;
    }

    
export const getGetAdminPostByIdQueryOptions = <TData = Awaited<ReturnType<typeof getAdminPostById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAdminPostByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAdminPostById>>> = ({ signal }) => getAdminPostById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAdminPostById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAdminPostByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getAdminPostById>>>
export type GetAdminPostByIdQueryError = ErrorResponse


export function useGetAdminPostById<TData = Awaited<ReturnType<typeof getAdminPostById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminPostById>>,
          TError,
          Awaited<ReturnType<typeof getAdminPostById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAdminPostById<TData = Awaited<ReturnType<typeof getAdminPostById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAdminPostById>>,
          TError,
          Awaited<ReturnType<typeof getAdminPostById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAdminPostById<TData = Awaited<ReturnType<typeof getAdminPostById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Read one post as an admin, including the pending revision for comparison
 */

export function useGetAdminPostById<TData = Awaited<ReturnType<typeof getAdminPostById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAdminPostById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAdminPostByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Approve, request changes or reject the pending submission
 */
export const reviewAdminPost = (
    id: string,
    adminPostReviewBody: AdminPostReviewBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PostReviewDecisionResponse>(
      {url: `/api/v1/admin/posts/${id}/review`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: adminPostReviewBody, signal
    },
      );
    }
  


export const getReviewAdminPostMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewAdminPost>>, TError,{id: string;data: AdminPostReviewBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reviewAdminPost>>, TError,{id: string;data: AdminPostReviewBody}, TContext> => {

const mutationKey = ['reviewAdminPost'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reviewAdminPost>>, {id: string;data: AdminPostReviewBody}> = (props) => {
          const {id,data} = props ?? {};

          return  reviewAdminPost(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReviewAdminPostMutationResult = NonNullable<Awaited<ReturnType<typeof reviewAdminPost>>>
    export type ReviewAdminPostMutationBody = AdminPostReviewBody
    export type ReviewAdminPostMutationError = ErrorResponse

    /**
 * @summary Approve, request changes or reject the pending submission
 */
export const useReviewAdminPost = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewAdminPost>>, TError,{id: string;data: AdminPostReviewBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reviewAdminPost>>,
        TError,
        {id: string;data: AdminPostReviewBody},
        TContext
      > => {

      const mutationOptions = getReviewAdminPostMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Unpublish any post (removed from public API, pages and sitemap)
 */
export const archiveAdminPost = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PostReviewDecisionResponse>(
      {url: `/api/v1/admin/posts/${id}/archive`, method: 'POST', signal
    },
      );
    }
  


export const getArchiveAdminPostMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof archiveAdminPost>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof archiveAdminPost>>, TError,{id: string}, TContext> => {

const mutationKey = ['archiveAdminPost'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof archiveAdminPost>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  archiveAdminPost(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ArchiveAdminPostMutationResult = NonNullable<Awaited<ReturnType<typeof archiveAdminPost>>>
    
    export type ArchiveAdminPostMutationError = ErrorResponse

    /**
 * @summary Unpublish any post (removed from public API, pages and sitemap)
 */
export const useArchiveAdminPost = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof archiveAdminPost>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof archiveAdminPost>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getArchiveAdminPostMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    