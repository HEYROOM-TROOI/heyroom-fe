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
  DeleteUserAuth200,
  GetUserAuthsParams,
  UserAuthCreateBody,
  UserAuthListResponse,
  UserAuthResponse,
  UserAuthUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all user auths
 */
export const getUserAuths = (
    params?: GetUserAuthsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserAuthListResponse>(
      {url: `/api/v1/user-auths`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetUserAuthsQueryKey = (params?: GetUserAuthsParams,) => {
    return [
    `/api/v1/user-auths`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetUserAuthsQueryOptions = <TData = Awaited<ReturnType<typeof getUserAuths>>, TError = void>(params?: GetUserAuthsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuths>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserAuthsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserAuths>>> = ({ signal }) => getUserAuths(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserAuths>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserAuthsQueryResult = NonNullable<Awaited<ReturnType<typeof getUserAuths>>>
export type GetUserAuthsQueryError = void


export function useGetUserAuths<TData = Awaited<ReturnType<typeof getUserAuths>>, TError = void>(
 params: undefined |  GetUserAuthsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuths>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserAuths>>,
          TError,
          Awaited<ReturnType<typeof getUserAuths>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserAuths<TData = Awaited<ReturnType<typeof getUserAuths>>, TError = void>(
 params?: GetUserAuthsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuths>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserAuths>>,
          TError,
          Awaited<ReturnType<typeof getUserAuths>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserAuths<TData = Awaited<ReturnType<typeof getUserAuths>>, TError = void>(
 params?: GetUserAuthsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuths>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all user auths
 */

export function useGetUserAuths<TData = Awaited<ReturnType<typeof getUserAuths>>, TError = void>(
 params?: GetUserAuthsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuths>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserAuthsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create user auth
 */
export const createUserAuth = (
    userAuthCreateBody: UserAuthCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserAuthResponse>(
      {url: `/api/v1/user-auths`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: userAuthCreateBody, signal
    },
      );
    }
  


export const getCreateUserAuthMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserAuth>>, TError,{data: UserAuthCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createUserAuth>>, TError,{data: UserAuthCreateBody}, TContext> => {

const mutationKey = ['createUserAuth'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createUserAuth>>, {data: UserAuthCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createUserAuth(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateUserAuthMutationResult = NonNullable<Awaited<ReturnType<typeof createUserAuth>>>
    export type CreateUserAuthMutationBody = UserAuthCreateBody
    export type CreateUserAuthMutationError = void

    /**
 * @summary Create user auth
 */
export const useCreateUserAuth = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserAuth>>, TError,{data: UserAuthCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createUserAuth>>,
        TError,
        {data: UserAuthCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateUserAuthMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get user auth by ID
 */
export const getUserAuthById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserAuthResponse>(
      {url: `/api/v1/user-auths/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetUserAuthByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/user-auths/${id}`
    ] as const;
    }

    
export const getGetUserAuthByIdQueryOptions = <TData = Awaited<ReturnType<typeof getUserAuthById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuthById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserAuthByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserAuthById>>> = ({ signal }) => getUserAuthById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserAuthById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserAuthByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getUserAuthById>>>
export type GetUserAuthByIdQueryError = void


export function useGetUserAuthById<TData = Awaited<ReturnType<typeof getUserAuthById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuthById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserAuthById>>,
          TError,
          Awaited<ReturnType<typeof getUserAuthById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserAuthById<TData = Awaited<ReturnType<typeof getUserAuthById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuthById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserAuthById>>,
          TError,
          Awaited<ReturnType<typeof getUserAuthById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserAuthById<TData = Awaited<ReturnType<typeof getUserAuthById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuthById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get user auth by ID
 */

export function useGetUserAuthById<TData = Awaited<ReturnType<typeof getUserAuthById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserAuthById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserAuthByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update user auth
 */
export const updateUserAuth = (
    id: string,
    userAuthUpdateBody: UserAuthUpdateBody,
 ) => {
      
      
      return mainInstance<UserAuthResponse>(
      {url: `/api/v1/user-auths/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: userAuthUpdateBody
    },
      );
    }
  


export const getUpdateUserAuthMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserAuth>>, TError,{id: string;data: UserAuthUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateUserAuth>>, TError,{id: string;data: UserAuthUpdateBody}, TContext> => {

const mutationKey = ['updateUserAuth'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateUserAuth>>, {id: string;data: UserAuthUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateUserAuth(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateUserAuthMutationResult = NonNullable<Awaited<ReturnType<typeof updateUserAuth>>>
    export type UpdateUserAuthMutationBody = UserAuthUpdateBody
    export type UpdateUserAuthMutationError = void

    /**
 * @summary Update user auth
 */
export const useUpdateUserAuth = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserAuth>>, TError,{id: string;data: UserAuthUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateUserAuth>>,
        TError,
        {id: string;data: UserAuthUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateUserAuthMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete user auth
 */
export const deleteUserAuth = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteUserAuth200>(
      {url: `/api/v1/user-auths/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteUserAuthMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserAuth>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteUserAuth>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteUserAuth'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteUserAuth>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteUserAuth(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteUserAuthMutationResult = NonNullable<Awaited<ReturnType<typeof deleteUserAuth>>>
    
    export type DeleteUserAuthMutationError = void

    /**
 * @summary Delete user auth
 */
export const useDeleteUserAuth = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserAuth>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteUserAuth>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteUserAuthMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    