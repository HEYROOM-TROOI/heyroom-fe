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
  GetMyPropertyInquiriesParams,
  GetPropertyInquiriesParams,
  PropertyInquiryListResponse,
  PropertyInquiryResponse,
  PropertyInquiryReviewBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List the current user’s viewing and rental requests
 */
export const getMyPropertyInquiries = (
    params?: GetMyPropertyInquiriesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PropertyInquiryListResponse>(
      {url: `/api/v1/property-inquiries/mine`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetMyPropertyInquiriesQueryKey = (params?: GetMyPropertyInquiriesParams,) => {
    return [
    `/api/v1/property-inquiries/mine`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetMyPropertyInquiriesQueryOptions = <TData = Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError = ErrorResponse>(params?: GetMyPropertyInquiriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetMyPropertyInquiriesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getMyPropertyInquiries>>> = ({ signal }) => getMyPropertyInquiries(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetMyPropertyInquiriesQueryResult = NonNullable<Awaited<ReturnType<typeof getMyPropertyInquiries>>>
export type GetMyPropertyInquiriesQueryError = ErrorResponse


export function useGetMyPropertyInquiries<TData = Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError = ErrorResponse>(
 params: undefined |  GetMyPropertyInquiriesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyPropertyInquiries>>,
          TError,
          Awaited<ReturnType<typeof getMyPropertyInquiries>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMyPropertyInquiries<TData = Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError = ErrorResponse>(
 params?: GetMyPropertyInquiriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyPropertyInquiries>>,
          TError,
          Awaited<ReturnType<typeof getMyPropertyInquiries>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetMyPropertyInquiries<TData = Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError = ErrorResponse>(
 params?: GetMyPropertyInquiriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List the current user’s viewing and rental requests
 */

export function useGetMyPropertyInquiries<TData = Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError = ErrorResponse>(
 params?: GetMyPropertyInquiriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyPropertyInquiries>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetMyPropertyInquiriesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary List inquiries in the current Owner scope or platform-wide Admin read-only scope
 */
export const getPropertyInquiries = (
    params?: GetPropertyInquiriesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PropertyInquiryListResponse>(
      {url: `/api/v1/property-inquiries`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetPropertyInquiriesQueryKey = (params?: GetPropertyInquiriesParams,) => {
    return [
    `/api/v1/property-inquiries`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetPropertyInquiriesQueryOptions = <TData = Awaited<ReturnType<typeof getPropertyInquiries>>, TError = ErrorResponse>(params?: GetPropertyInquiriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyInquiries>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPropertyInquiriesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPropertyInquiries>>> = ({ signal }) => getPropertyInquiries(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPropertyInquiries>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPropertyInquiriesQueryResult = NonNullable<Awaited<ReturnType<typeof getPropertyInquiries>>>
export type GetPropertyInquiriesQueryError = ErrorResponse


export function useGetPropertyInquiries<TData = Awaited<ReturnType<typeof getPropertyInquiries>>, TError = ErrorResponse>(
 params: undefined |  GetPropertyInquiriesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyInquiries>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyInquiries>>,
          TError,
          Awaited<ReturnType<typeof getPropertyInquiries>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyInquiries<TData = Awaited<ReturnType<typeof getPropertyInquiries>>, TError = ErrorResponse>(
 params?: GetPropertyInquiriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyInquiries>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyInquiries>>,
          TError,
          Awaited<ReturnType<typeof getPropertyInquiries>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyInquiries<TData = Awaited<ReturnType<typeof getPropertyInquiries>>, TError = ErrorResponse>(
 params?: GetPropertyInquiriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyInquiries>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List inquiries in the current Owner scope or platform-wide Admin read-only scope
 */

export function useGetPropertyInquiries<TData = Awaited<ReturnType<typeof getPropertyInquiries>>, TError = ErrorResponse>(
 params?: GetPropertyInquiriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyInquiries>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPropertyInquiriesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Owner accepts, declines, or completes an inquiry for their own property
 */
export const reviewPropertyInquiry = (
    id: string,
    propertyInquiryReviewBody: PropertyInquiryReviewBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PropertyInquiryResponse>(
      {url: `/api/v1/property-inquiries/${id}/review`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: propertyInquiryReviewBody, signal
    },
      );
    }
  


export const getReviewPropertyInquiryMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewPropertyInquiry>>, TError,{id: string;data: PropertyInquiryReviewBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reviewPropertyInquiry>>, TError,{id: string;data: PropertyInquiryReviewBody}, TContext> => {

const mutationKey = ['reviewPropertyInquiry'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reviewPropertyInquiry>>, {id: string;data: PropertyInquiryReviewBody}> = (props) => {
          const {id,data} = props ?? {};

          return  reviewPropertyInquiry(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReviewPropertyInquiryMutationResult = NonNullable<Awaited<ReturnType<typeof reviewPropertyInquiry>>>
    export type ReviewPropertyInquiryMutationBody = PropertyInquiryReviewBody
    export type ReviewPropertyInquiryMutationError = ErrorResponse

    /**
 * @summary Owner accepts, declines, or completes an inquiry for their own property
 */
export const useReviewPropertyInquiry = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reviewPropertyInquiry>>, TError,{id: string;data: PropertyInquiryReviewBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reviewPropertyInquiry>>,
        TError,
        {id: string;data: PropertyInquiryReviewBody},
        TContext
      > => {

      const mutationOptions = getReviewPropertyInquiryMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    