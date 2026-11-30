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
  PublicSiteSettingsResponse,
  SeoFooterSettingsResponse,
  SeoFooterSettingsUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get SEO & footer settings
 */
export const getSeoFooterSettings = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<SeoFooterSettingsResponse>(
      {url: `/api/v1/site-settings/seo`, method: 'GET', signal
    },
      );
    }
  



export const getGetSeoFooterSettingsQueryKey = () => {
    return [
    `/api/v1/site-settings/seo`
    ] as const;
    }

    
export const getGetSeoFooterSettingsQueryOptions = <TData = Awaited<ReturnType<typeof getSeoFooterSettings>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeoFooterSettings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetSeoFooterSettingsQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getSeoFooterSettings>>> = ({ signal }) => getSeoFooterSettings(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getSeoFooterSettings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetSeoFooterSettingsQueryResult = NonNullable<Awaited<ReturnType<typeof getSeoFooterSettings>>>
export type GetSeoFooterSettingsQueryError = ErrorResponse


export function useGetSeoFooterSettings<TData = Awaited<ReturnType<typeof getSeoFooterSettings>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeoFooterSettings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSeoFooterSettings>>,
          TError,
          Awaited<ReturnType<typeof getSeoFooterSettings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSeoFooterSettings<TData = Awaited<ReturnType<typeof getSeoFooterSettings>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeoFooterSettings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSeoFooterSettings>>,
          TError,
          Awaited<ReturnType<typeof getSeoFooterSettings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSeoFooterSettings<TData = Awaited<ReturnType<typeof getSeoFooterSettings>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeoFooterSettings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get SEO & footer settings
 */

export function useGetSeoFooterSettings<TData = Awaited<ReturnType<typeof getSeoFooterSettings>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeoFooterSettings>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetSeoFooterSettingsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update SEO & footer settings
 */
export const updateSeoFooterSettings = (
    seoFooterSettingsUpdateBody: SeoFooterSettingsUpdateBody,
 ) => {
      
      
      return mainInstance<SeoFooterSettingsResponse>(
      {url: `/api/v1/site-settings/seo`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: seoFooterSettingsUpdateBody
    },
      );
    }
  


export const getUpdateSeoFooterSettingsMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateSeoFooterSettings>>, TError,{data: SeoFooterSettingsUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateSeoFooterSettings>>, TError,{data: SeoFooterSettingsUpdateBody}, TContext> => {

const mutationKey = ['updateSeoFooterSettings'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateSeoFooterSettings>>, {data: SeoFooterSettingsUpdateBody}> = (props) => {
          const {data} = props ?? {};

          return  updateSeoFooterSettings(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateSeoFooterSettingsMutationResult = NonNullable<Awaited<ReturnType<typeof updateSeoFooterSettings>>>
    export type UpdateSeoFooterSettingsMutationBody = SeoFooterSettingsUpdateBody
    export type UpdateSeoFooterSettingsMutationError = ErrorResponse

    /**
 * @summary Update SEO & footer settings
 */
export const useUpdateSeoFooterSettings = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateSeoFooterSettings>>, TError,{data: SeoFooterSettingsUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateSeoFooterSettings>>,
        TError,
        {data: SeoFooterSettingsUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateSeoFooterSettingsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get public site settings (SEO, footer, company name, OG image URL)
 */
export const getPublicSiteSettings = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PublicSiteSettingsResponse>(
      {url: `/api/v1/public/site-settings`, method: 'GET', signal
    },
      );
    }
  



export const getGetPublicSiteSettingsQueryKey = () => {
    return [
    `/api/v1/public/site-settings`
    ] as const;
    }

    
export const getGetPublicSiteSettingsQueryOptions = <TData = Awaited<ReturnType<typeof getPublicSiteSettings>>, TError = unknown>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublicSiteSettingsQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublicSiteSettings>>> = ({ signal }) => getPublicSiteSettings(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublicSiteSettingsQueryResult = NonNullable<Awaited<ReturnType<typeof getPublicSiteSettings>>>
export type GetPublicSiteSettingsQueryError = unknown


export function useGetPublicSiteSettings<TData = Awaited<ReturnType<typeof getPublicSiteSettings>>, TError = unknown>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicSiteSettings>>,
          TError,
          Awaited<ReturnType<typeof getPublicSiteSettings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicSiteSettings<TData = Awaited<ReturnType<typeof getPublicSiteSettings>>, TError = unknown>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicSiteSettings>>,
          TError,
          Awaited<ReturnType<typeof getPublicSiteSettings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicSiteSettings<TData = Awaited<ReturnType<typeof getPublicSiteSettings>>, TError = unknown>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get public site settings (SEO, footer, company name, OG image URL)
 */

export function useGetPublicSiteSettings<TData = Awaited<ReturnType<typeof getPublicSiteSettings>>, TError = unknown>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettings>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublicSiteSettingsQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Serve the currently configured OG cover image
 */
export const getPublicSiteSettingsOgImage = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<void>(
      {url: `/api/v1/public/site-settings/og-image`, method: 'GET', signal
    },
      );
    }
  



export const getGetPublicSiteSettingsOgImageQueryKey = () => {
    return [
    `/api/v1/public/site-settings/og-image`
    ] as const;
    }

    
export const getGetPublicSiteSettingsOgImageQueryOptions = <TData = Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublicSiteSettingsOgImageQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>> = ({ signal }) => getPublicSiteSettingsOgImage(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublicSiteSettingsOgImageQueryResult = NonNullable<Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>>
export type GetPublicSiteSettingsOgImageQueryError = ErrorResponse


export function useGetPublicSiteSettingsOgImage<TData = Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>,
          TError,
          Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicSiteSettingsOgImage<TData = Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>,
          TError,
          Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicSiteSettingsOgImage<TData = Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Serve the currently configured OG cover image
 */

export function useGetPublicSiteSettingsOgImage<TData = Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicSiteSettingsOgImage>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublicSiteSettingsOgImageQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




