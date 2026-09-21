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
  DeleteEmailVerifyToken200,
  EmailVerifyTokenCreateBody,
  EmailVerifyTokenListResponse,
  EmailVerifyTokenResponse,
  EmailVerifyTokenUpdateBody,
  GetEmailVerifyTokensParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all email verify tokens
 */
export const getEmailVerifyTokens = (
    params?: GetEmailVerifyTokensParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<EmailVerifyTokenListResponse>(
      {url: `/api/v1/email-verify-tokens`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetEmailVerifyTokensQueryKey = (params?: GetEmailVerifyTokensParams,) => {
    return [
    `/api/v1/email-verify-tokens`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetEmailVerifyTokensQueryOptions = <TData = Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError = void>(params?: GetEmailVerifyTokensParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetEmailVerifyTokensQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getEmailVerifyTokens>>> = ({ signal }) => getEmailVerifyTokens(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetEmailVerifyTokensQueryResult = NonNullable<Awaited<ReturnType<typeof getEmailVerifyTokens>>>
export type GetEmailVerifyTokensQueryError = void


export function useGetEmailVerifyTokens<TData = Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError = void>(
 params: undefined |  GetEmailVerifyTokensParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEmailVerifyTokens>>,
          TError,
          Awaited<ReturnType<typeof getEmailVerifyTokens>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetEmailVerifyTokens<TData = Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError = void>(
 params?: GetEmailVerifyTokensParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEmailVerifyTokens>>,
          TError,
          Awaited<ReturnType<typeof getEmailVerifyTokens>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetEmailVerifyTokens<TData = Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError = void>(
 params?: GetEmailVerifyTokensParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all email verify tokens
 */

export function useGetEmailVerifyTokens<TData = Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError = void>(
 params?: GetEmailVerifyTokensParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokens>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetEmailVerifyTokensQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create email verify token
 */
export const createEmailVerifyToken = (
    emailVerifyTokenCreateBody: EmailVerifyTokenCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<EmailVerifyTokenResponse>(
      {url: `/api/v1/email-verify-tokens`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: emailVerifyTokenCreateBody, signal
    },
      );
    }
  


export const getCreateEmailVerifyTokenMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createEmailVerifyToken>>, TError,{data: EmailVerifyTokenCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createEmailVerifyToken>>, TError,{data: EmailVerifyTokenCreateBody}, TContext> => {

const mutationKey = ['createEmailVerifyToken'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createEmailVerifyToken>>, {data: EmailVerifyTokenCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createEmailVerifyToken(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateEmailVerifyTokenMutationResult = NonNullable<Awaited<ReturnType<typeof createEmailVerifyToken>>>
    export type CreateEmailVerifyTokenMutationBody = EmailVerifyTokenCreateBody
    export type CreateEmailVerifyTokenMutationError = void

    /**
 * @summary Create email verify token
 */
export const useCreateEmailVerifyToken = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createEmailVerifyToken>>, TError,{data: EmailVerifyTokenCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createEmailVerifyToken>>,
        TError,
        {data: EmailVerifyTokenCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateEmailVerifyTokenMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get email verify token by ID
 */
export const getEmailVerifyTokenById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<EmailVerifyTokenResponse>(
      {url: `/api/v1/email-verify-tokens/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetEmailVerifyTokenByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/email-verify-tokens/${id}`
    ] as const;
    }

    
export const getGetEmailVerifyTokenByIdQueryOptions = <TData = Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetEmailVerifyTokenByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getEmailVerifyTokenById>>> = ({ signal }) => getEmailVerifyTokenById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetEmailVerifyTokenByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getEmailVerifyTokenById>>>
export type GetEmailVerifyTokenByIdQueryError = void


export function useGetEmailVerifyTokenById<TData = Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEmailVerifyTokenById>>,
          TError,
          Awaited<ReturnType<typeof getEmailVerifyTokenById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetEmailVerifyTokenById<TData = Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEmailVerifyTokenById>>,
          TError,
          Awaited<ReturnType<typeof getEmailVerifyTokenById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetEmailVerifyTokenById<TData = Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get email verify token by ID
 */

export function useGetEmailVerifyTokenById<TData = Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEmailVerifyTokenById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetEmailVerifyTokenByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update email verify token
 */
export const updateEmailVerifyToken = (
    id: string,
    emailVerifyTokenUpdateBody: EmailVerifyTokenUpdateBody,
 ) => {
      
      
      return mainInstance<EmailVerifyTokenResponse>(
      {url: `/api/v1/email-verify-tokens/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: emailVerifyTokenUpdateBody
    },
      );
    }
  


export const getUpdateEmailVerifyTokenMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateEmailVerifyToken>>, TError,{id: string;data: EmailVerifyTokenUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateEmailVerifyToken>>, TError,{id: string;data: EmailVerifyTokenUpdateBody}, TContext> => {

const mutationKey = ['updateEmailVerifyToken'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateEmailVerifyToken>>, {id: string;data: EmailVerifyTokenUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateEmailVerifyToken(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateEmailVerifyTokenMutationResult = NonNullable<Awaited<ReturnType<typeof updateEmailVerifyToken>>>
    export type UpdateEmailVerifyTokenMutationBody = EmailVerifyTokenUpdateBody
    export type UpdateEmailVerifyTokenMutationError = void

    /**
 * @summary Update email verify token
 */
export const useUpdateEmailVerifyToken = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateEmailVerifyToken>>, TError,{id: string;data: EmailVerifyTokenUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateEmailVerifyToken>>,
        TError,
        {id: string;data: EmailVerifyTokenUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateEmailVerifyTokenMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete email verify token
 */
export const deleteEmailVerifyToken = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteEmailVerifyToken200>(
      {url: `/api/v1/email-verify-tokens/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteEmailVerifyTokenMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteEmailVerifyToken>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteEmailVerifyToken>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteEmailVerifyToken'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteEmailVerifyToken>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteEmailVerifyToken(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteEmailVerifyTokenMutationResult = NonNullable<Awaited<ReturnType<typeof deleteEmailVerifyToken>>>
    
    export type DeleteEmailVerifyTokenMutationError = void

    /**
 * @summary Delete email verify token
 */
export const useDeleteEmailVerifyToken = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteEmailVerifyToken>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteEmailVerifyToken>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteEmailVerifyTokenMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    