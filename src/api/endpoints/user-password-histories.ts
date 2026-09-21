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
  DeleteUserPasswordHistory200,
  GetUserPasswordHistoriesParams,
  UserPasswordHistoryCreateBody,
  UserPasswordHistoryListResponse,
  UserPasswordHistoryResponse,
  UserPasswordHistoryUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all user password histories
 */
export const getUserPasswordHistories = (
    params?: GetUserPasswordHistoriesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserPasswordHistoryListResponse>(
      {url: `/api/v1/user-password-histories`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetUserPasswordHistoriesQueryKey = (params?: GetUserPasswordHistoriesParams,) => {
    return [
    `/api/v1/user-password-histories`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetUserPasswordHistoriesQueryOptions = <TData = Awaited<ReturnType<typeof getUserPasswordHistories>>, TError = void>(params?: GetUserPasswordHistoriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistories>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserPasswordHistoriesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserPasswordHistories>>> = ({ signal }) => getUserPasswordHistories(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistories>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserPasswordHistoriesQueryResult = NonNullable<Awaited<ReturnType<typeof getUserPasswordHistories>>>
export type GetUserPasswordHistoriesQueryError = void


export function useGetUserPasswordHistories<TData = Awaited<ReturnType<typeof getUserPasswordHistories>>, TError = void>(
 params: undefined |  GetUserPasswordHistoriesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistories>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserPasswordHistories>>,
          TError,
          Awaited<ReturnType<typeof getUserPasswordHistories>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserPasswordHistories<TData = Awaited<ReturnType<typeof getUserPasswordHistories>>, TError = void>(
 params?: GetUserPasswordHistoriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistories>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserPasswordHistories>>,
          TError,
          Awaited<ReturnType<typeof getUserPasswordHistories>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserPasswordHistories<TData = Awaited<ReturnType<typeof getUserPasswordHistories>>, TError = void>(
 params?: GetUserPasswordHistoriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistories>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all user password histories
 */

export function useGetUserPasswordHistories<TData = Awaited<ReturnType<typeof getUserPasswordHistories>>, TError = void>(
 params?: GetUserPasswordHistoriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistories>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserPasswordHistoriesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create user password history
 */
export const createUserPasswordHistory = (
    userPasswordHistoryCreateBody: UserPasswordHistoryCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserPasswordHistoryResponse>(
      {url: `/api/v1/user-password-histories`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: userPasswordHistoryCreateBody, signal
    },
      );
    }
  


export const getCreateUserPasswordHistoryMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserPasswordHistory>>, TError,{data: UserPasswordHistoryCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createUserPasswordHistory>>, TError,{data: UserPasswordHistoryCreateBody}, TContext> => {

const mutationKey = ['createUserPasswordHistory'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createUserPasswordHistory>>, {data: UserPasswordHistoryCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createUserPasswordHistory(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateUserPasswordHistoryMutationResult = NonNullable<Awaited<ReturnType<typeof createUserPasswordHistory>>>
    export type CreateUserPasswordHistoryMutationBody = UserPasswordHistoryCreateBody
    export type CreateUserPasswordHistoryMutationError = void

    /**
 * @summary Create user password history
 */
export const useCreateUserPasswordHistory = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserPasswordHistory>>, TError,{data: UserPasswordHistoryCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createUserPasswordHistory>>,
        TError,
        {data: UserPasswordHistoryCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateUserPasswordHistoryMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get user password history by ID
 */
export const getUserPasswordHistoryById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserPasswordHistoryResponse>(
      {url: `/api/v1/user-password-histories/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetUserPasswordHistoryByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/user-password-histories/${id}`
    ] as const;
    }

    
export const getGetUserPasswordHistoryByIdQueryOptions = <TData = Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserPasswordHistoryByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserPasswordHistoryById>>> = ({ signal }) => getUserPasswordHistoryById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserPasswordHistoryByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getUserPasswordHistoryById>>>
export type GetUserPasswordHistoryByIdQueryError = void


export function useGetUserPasswordHistoryById<TData = Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserPasswordHistoryById>>,
          TError,
          Awaited<ReturnType<typeof getUserPasswordHistoryById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserPasswordHistoryById<TData = Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserPasswordHistoryById>>,
          TError,
          Awaited<ReturnType<typeof getUserPasswordHistoryById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserPasswordHistoryById<TData = Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get user password history by ID
 */

export function useGetUserPasswordHistoryById<TData = Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserPasswordHistoryById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserPasswordHistoryByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update user password history
 */
export const updateUserPasswordHistory = (
    id: string,
    userPasswordHistoryUpdateBody: UserPasswordHistoryUpdateBody,
 ) => {
      
      
      return mainInstance<UserPasswordHistoryResponse>(
      {url: `/api/v1/user-password-histories/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: userPasswordHistoryUpdateBody
    },
      );
    }
  


export const getUpdateUserPasswordHistoryMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserPasswordHistory>>, TError,{id: string;data: UserPasswordHistoryUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateUserPasswordHistory>>, TError,{id: string;data: UserPasswordHistoryUpdateBody}, TContext> => {

const mutationKey = ['updateUserPasswordHistory'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateUserPasswordHistory>>, {id: string;data: UserPasswordHistoryUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateUserPasswordHistory(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateUserPasswordHistoryMutationResult = NonNullable<Awaited<ReturnType<typeof updateUserPasswordHistory>>>
    export type UpdateUserPasswordHistoryMutationBody = UserPasswordHistoryUpdateBody
    export type UpdateUserPasswordHistoryMutationError = void

    /**
 * @summary Update user password history
 */
export const useUpdateUserPasswordHistory = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserPasswordHistory>>, TError,{id: string;data: UserPasswordHistoryUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateUserPasswordHistory>>,
        TError,
        {id: string;data: UserPasswordHistoryUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateUserPasswordHistoryMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete user password history
 */
export const deleteUserPasswordHistory = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteUserPasswordHistory200>(
      {url: `/api/v1/user-password-histories/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteUserPasswordHistoryMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserPasswordHistory>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteUserPasswordHistory>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteUserPasswordHistory'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteUserPasswordHistory>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteUserPasswordHistory(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteUserPasswordHistoryMutationResult = NonNullable<Awaited<ReturnType<typeof deleteUserPasswordHistory>>>
    
    export type DeleteUserPasswordHistoryMutationError = void

    /**
 * @summary Delete user password history
 */
export const useDeleteUserPasswordHistory = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserPasswordHistory>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteUserPasswordHistory>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteUserPasswordHistoryMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    