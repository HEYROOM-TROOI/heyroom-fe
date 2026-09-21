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
  DeletePasswordResetToken200,
  GetPasswordResetTokensParams,
  PasswordResetTokenCreateBody,
  PasswordResetTokenListResponse,
  PasswordResetTokenResponse,
  PasswordResetTokenUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all password reset tokens
 */
export const getPasswordResetTokens = (
    params?: GetPasswordResetTokensParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PasswordResetTokenListResponse>(
      {url: `/api/v1/password-reset-tokens`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetPasswordResetTokensQueryKey = (params?: GetPasswordResetTokensParams,) => {
    return [
    `/api/v1/password-reset-tokens`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetPasswordResetTokensQueryOptions = <TData = Awaited<ReturnType<typeof getPasswordResetTokens>>, TError = void>(params?: GetPasswordResetTokensParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokens>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPasswordResetTokensQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPasswordResetTokens>>> = ({ signal }) => getPasswordResetTokens(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokens>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPasswordResetTokensQueryResult = NonNullable<Awaited<ReturnType<typeof getPasswordResetTokens>>>
export type GetPasswordResetTokensQueryError = void


export function useGetPasswordResetTokens<TData = Awaited<ReturnType<typeof getPasswordResetTokens>>, TError = void>(
 params: undefined |  GetPasswordResetTokensParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokens>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPasswordResetTokens>>,
          TError,
          Awaited<ReturnType<typeof getPasswordResetTokens>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPasswordResetTokens<TData = Awaited<ReturnType<typeof getPasswordResetTokens>>, TError = void>(
 params?: GetPasswordResetTokensParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokens>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPasswordResetTokens>>,
          TError,
          Awaited<ReturnType<typeof getPasswordResetTokens>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPasswordResetTokens<TData = Awaited<ReturnType<typeof getPasswordResetTokens>>, TError = void>(
 params?: GetPasswordResetTokensParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokens>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all password reset tokens
 */

export function useGetPasswordResetTokens<TData = Awaited<ReturnType<typeof getPasswordResetTokens>>, TError = void>(
 params?: GetPasswordResetTokensParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokens>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPasswordResetTokensQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create password reset token
 */
export const createPasswordResetToken = (
    passwordResetTokenCreateBody: PasswordResetTokenCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PasswordResetTokenResponse>(
      {url: `/api/v1/password-reset-tokens`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: passwordResetTokenCreateBody, signal
    },
      );
    }
  


export const getCreatePasswordResetTokenMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPasswordResetToken>>, TError,{data: PasswordResetTokenCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createPasswordResetToken>>, TError,{data: PasswordResetTokenCreateBody}, TContext> => {

const mutationKey = ['createPasswordResetToken'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createPasswordResetToken>>, {data: PasswordResetTokenCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createPasswordResetToken(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreatePasswordResetTokenMutationResult = NonNullable<Awaited<ReturnType<typeof createPasswordResetToken>>>
    export type CreatePasswordResetTokenMutationBody = PasswordResetTokenCreateBody
    export type CreatePasswordResetTokenMutationError = void

    /**
 * @summary Create password reset token
 */
export const useCreatePasswordResetToken = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPasswordResetToken>>, TError,{data: PasswordResetTokenCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createPasswordResetToken>>,
        TError,
        {data: PasswordResetTokenCreateBody},
        TContext
      > => {

      const mutationOptions = getCreatePasswordResetTokenMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get password reset token by ID
 */
export const getPasswordResetTokenById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PasswordResetTokenResponse>(
      {url: `/api/v1/password-reset-tokens/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetPasswordResetTokenByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/password-reset-tokens/${id}`
    ] as const;
    }

    
export const getGetPasswordResetTokenByIdQueryOptions = <TData = Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPasswordResetTokenByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPasswordResetTokenById>>> = ({ signal }) => getPasswordResetTokenById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPasswordResetTokenByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getPasswordResetTokenById>>>
export type GetPasswordResetTokenByIdQueryError = void


export function useGetPasswordResetTokenById<TData = Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPasswordResetTokenById>>,
          TError,
          Awaited<ReturnType<typeof getPasswordResetTokenById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPasswordResetTokenById<TData = Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPasswordResetTokenById>>,
          TError,
          Awaited<ReturnType<typeof getPasswordResetTokenById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPasswordResetTokenById<TData = Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get password reset token by ID
 */

export function useGetPasswordResetTokenById<TData = Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPasswordResetTokenById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPasswordResetTokenByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update password reset token
 */
export const updatePasswordResetToken = (
    id: string,
    passwordResetTokenUpdateBody: PasswordResetTokenUpdateBody,
 ) => {
      
      
      return mainInstance<PasswordResetTokenResponse>(
      {url: `/api/v1/password-reset-tokens/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: passwordResetTokenUpdateBody
    },
      );
    }
  


export const getUpdatePasswordResetTokenMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updatePasswordResetToken>>, TError,{id: string;data: PasswordResetTokenUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updatePasswordResetToken>>, TError,{id: string;data: PasswordResetTokenUpdateBody}, TContext> => {

const mutationKey = ['updatePasswordResetToken'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updatePasswordResetToken>>, {id: string;data: PasswordResetTokenUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updatePasswordResetToken(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdatePasswordResetTokenMutationResult = NonNullable<Awaited<ReturnType<typeof updatePasswordResetToken>>>
    export type UpdatePasswordResetTokenMutationBody = PasswordResetTokenUpdateBody
    export type UpdatePasswordResetTokenMutationError = void

    /**
 * @summary Update password reset token
 */
export const useUpdatePasswordResetToken = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updatePasswordResetToken>>, TError,{id: string;data: PasswordResetTokenUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updatePasswordResetToken>>,
        TError,
        {id: string;data: PasswordResetTokenUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdatePasswordResetTokenMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete password reset token
 */
export const deletePasswordResetToken = (
    id: string,
 ) => {
      
      
      return mainInstance<DeletePasswordResetToken200>(
      {url: `/api/v1/password-reset-tokens/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeletePasswordResetTokenMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deletePasswordResetToken>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deletePasswordResetToken>>, TError,{id: string}, TContext> => {

const mutationKey = ['deletePasswordResetToken'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deletePasswordResetToken>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deletePasswordResetToken(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeletePasswordResetTokenMutationResult = NonNullable<Awaited<ReturnType<typeof deletePasswordResetToken>>>
    
    export type DeletePasswordResetTokenMutationError = void

    /**
 * @summary Delete password reset token
 */
export const useDeletePasswordResetToken = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deletePasswordResetToken>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deletePasswordResetToken>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeletePasswordResetTokenMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    