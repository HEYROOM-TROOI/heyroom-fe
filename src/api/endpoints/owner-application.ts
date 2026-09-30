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
  GetOwnerApplicationsParams,
  OwnerApplicationCreateBody,
  OwnerApplicationListResponse,
  OwnerApplicationMineResponse,
  OwnerApplicationResponse,
  OwnerApplicationReviewBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get the current user owner application
 */
export const getMyOwnerApplication = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<OwnerApplicationMineResponse>(
      {url: `/api/v1/owner-applications/me`, method: 'GET', signal
    },
      );
    }
  



export const getGetMyOwnerApplicationQueryKey = () => {
    return [
    `/api/v1/owner-applications/me`
    ] as const;
    }

    
export const getGetMyOwnerApplicationQueryOptions = <TData = Awaited<ReturnType<typeof getMyOwnerApplication>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOwnerApplication>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetMyOwnerApplicationQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getMyOwnerApplication>>> = ({ signal }) => getMyOwnerApplication(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getMyOwnerApplication>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetMyOwnerApplicationQueryResult = NonNullable<Awaited<ReturnType<typeof getMyOwnerApplication>>>
export type GetMyOwnerApplicationQueryError = ErrorResponse


export function useGetMyOwnerApplication<TData = Awaited<ReturnType<typeof getMyOwnerApplication>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOwnerApplication>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyOwnerApplication>>,
          TError,
          Awaited<ReturnType<typeof getMyOwnerApplication>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMyOwnerApplication<TData = Awaited<ReturnType<typeof getMyOwnerApplication>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOwnerApplication>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyOwnerApplication>>,
          TError,
          Awaited<ReturnType<typeof getMyOwnerApplication>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMyOwnerApplication<TData = Awaited<ReturnType<typeof getMyOwnerApplication>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOwnerApplication>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get the current user owner application
 */

export function useGetMyOwnerApplication<TData = Awaited<ReturnType<typeof getMyOwnerApplication>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOwnerApplication>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetMyOwnerApplicationQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary List owner applications for administrators
 */
export const getOwnerApplications = (
    params?: GetOwnerApplicationsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<OwnerApplicationListResponse>(
      {url: `/api/v1/owner-applications`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetOwnerApplicationsQueryKey = (params?: GetOwnerApplicationsParams,) => {
    return [
    `/api/v1/owner-applications`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetOwnerApplicationsQueryOptions = <TData = Awaited<ReturnType<typeof getOwnerApplications>>, TError = ErrorResponse>(params?: GetOwnerApplicationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerApplications>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetOwnerApplicationsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getOwnerApplications>>> = ({ signal }) => getOwnerApplications(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getOwnerApplications>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetOwnerApplicationsQueryResult = NonNullable<Awaited<ReturnType<typeof getOwnerApplications>>>
export type GetOwnerApplicationsQueryError = ErrorResponse


export function useGetOwnerApplications<TData = Awaited<ReturnType<typeof getOwnerApplications>>, TError = ErrorResponse>(
 params: undefined |  GetOwnerApplicationsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerApplications>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getOwnerApplications>>,
          TError,
          Awaited<ReturnType<typeof getOwnerApplications>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetOwnerApplications<TData = Awaited<ReturnType<typeof getOwnerApplications>>, TError = ErrorResponse>(
 params?: GetOwnerApplicationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerApplications>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getOwnerApplications>>,
          TError,
          Awaited<ReturnType<typeof getOwnerApplications>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetOwnerApplications<TData = Awaited<ReturnType<typeof getOwnerApplications>>, TError = ErrorResponse>(
 params?: GetOwnerApplicationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerApplications>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List owner applications for administrators
 */

export function useGetOwnerApplications<TData = Awaited<ReturnType<typeof getOwnerApplications>>, TError = ErrorResponse>(
 params?: GetOwnerApplicationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerApplications>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetOwnerApplicationsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Apply to become a HeyRoom property owner
 */
export const createOwnerApplication = (
    ownerApplicationCreateBody: OwnerApplicationCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<OwnerApplicationResponse>(
      {url: `/api/v1/owner-applications`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: ownerApplicationCreateBody, signal
    },
      );
    }
  


export const getCreateOwnerApplicationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createOwnerApplication>>, TError,{data: OwnerApplicationCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createOwnerApplication>>, TError,{data: OwnerApplicationCreateBody}, TContext> => {

const mutationKey = ['createOwnerApplication'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createOwnerApplication>>, {data: OwnerApplicationCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createOwnerApplication(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateOwnerApplicationMutationResult = NonNullable<Awaited<ReturnType<typeof createOwnerApplication>>>
    export type CreateOwnerApplicationMutationBody = OwnerApplicationCreateBody
    export type CreateOwnerApplicationMutationError = ErrorResponse

    /**
 * @summary Apply to become a HeyRoom property owner
 */
export const useCreateOwnerApplication = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createOwnerApplication>>, TError,{data: OwnerApplicationCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createOwnerApplication>>,
        TError,
        {data: OwnerApplicationCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateOwnerApplicationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Approve or reject an owner application
 */
export const reviewOwnerApplication = (
    id: string,
    ownerApplicationReviewBody: OwnerApplicationReviewBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<OwnerApplicationResponse>(
      {url: `/api/v1/owner-applications/${id}/review`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: ownerApplicationReviewBody, signal
    },
      );
    }
  


export const getReviewOwnerApplicationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewOwnerApplication>>, TError,{id: string;data: OwnerApplicationReviewBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reviewOwnerApplication>>, TError,{id: string;data: OwnerApplicationReviewBody}, TContext> => {

const mutationKey = ['reviewOwnerApplication'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reviewOwnerApplication>>, {id: string;data: OwnerApplicationReviewBody}> = (props) => {
          const {id,data} = props ?? {};

          return  reviewOwnerApplication(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReviewOwnerApplicationMutationResult = NonNullable<Awaited<ReturnType<typeof reviewOwnerApplication>>>
    export type ReviewOwnerApplicationMutationBody = OwnerApplicationReviewBody
    export type ReviewOwnerApplicationMutationError = ErrorResponse

    /**
 * @summary Approve or reject an owner application
 */
export const useReviewOwnerApplication = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewOwnerApplication>>, TError,{id: string;data: OwnerApplicationReviewBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reviewOwnerApplication>>,
        TError,
        {id: string;data: OwnerApplicationReviewBody},
        TContext
      > => {

      const mutationOptions = getReviewOwnerApplicationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    