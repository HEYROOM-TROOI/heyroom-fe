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
  DeleteUserSession200,
  GetUserSessionsParams,
  UserSessionCreateBody,
  UserSessionListResponse,
  UserSessionResponse,
  UserSessionUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all user sessions
 */
export const getUserSessions = (
    params?: GetUserSessionsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserSessionListResponse>(
      {url: `/api/v1/user-sessions`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetUserSessionsQueryKey = (params?: GetUserSessionsParams,) => {
    return [
    `/api/v1/user-sessions`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetUserSessionsQueryOptions = <TData = Awaited<ReturnType<typeof getUserSessions>>, TError = void>(params?: GetUserSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessions>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserSessionsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserSessions>>> = ({ signal }) => getUserSessions(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserSessions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserSessionsQueryResult = NonNullable<Awaited<ReturnType<typeof getUserSessions>>>
export type GetUserSessionsQueryError = void


export function useGetUserSessions<TData = Awaited<ReturnType<typeof getUserSessions>>, TError = void>(
 params: undefined |  GetUserSessionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserSessions>>,
          TError,
          Awaited<ReturnType<typeof getUserSessions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserSessions<TData = Awaited<ReturnType<typeof getUserSessions>>, TError = void>(
 params?: GetUserSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserSessions>>,
          TError,
          Awaited<ReturnType<typeof getUserSessions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserSessions<TData = Awaited<ReturnType<typeof getUserSessions>>, TError = void>(
 params?: GetUserSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessions>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all user sessions
 */

export function useGetUserSessions<TData = Awaited<ReturnType<typeof getUserSessions>>, TError = void>(
 params?: GetUserSessionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessions>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserSessionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create user session
 */
export const createUserSession = (
    userSessionCreateBody: UserSessionCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserSessionResponse>(
      {url: `/api/v1/user-sessions`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: userSessionCreateBody, signal
    },
      );
    }
  


export const getCreateUserSessionMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserSession>>, TError,{data: UserSessionCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createUserSession>>, TError,{data: UserSessionCreateBody}, TContext> => {

const mutationKey = ['createUserSession'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createUserSession>>, {data: UserSessionCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createUserSession(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateUserSessionMutationResult = NonNullable<Awaited<ReturnType<typeof createUserSession>>>
    export type CreateUserSessionMutationBody = UserSessionCreateBody
    export type CreateUserSessionMutationError = void

    /**
 * @summary Create user session
 */
export const useCreateUserSession = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserSession>>, TError,{data: UserSessionCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createUserSession>>,
        TError,
        {data: UserSessionCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateUserSessionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get user session by ID
 */
export const getUserSessionById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserSessionResponse>(
      {url: `/api/v1/user-sessions/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetUserSessionByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/user-sessions/${id}`
    ] as const;
    }

    
export const getGetUserSessionByIdQueryOptions = <TData = Awaited<ReturnType<typeof getUserSessionById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserSessionByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserSessionById>>> = ({ signal }) => getUserSessionById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserSessionById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserSessionByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getUserSessionById>>>
export type GetUserSessionByIdQueryError = void


export function useGetUserSessionById<TData = Awaited<ReturnType<typeof getUserSessionById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserSessionById>>,
          TError,
          Awaited<ReturnType<typeof getUserSessionById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserSessionById<TData = Awaited<ReturnType<typeof getUserSessionById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserSessionById>>,
          TError,
          Awaited<ReturnType<typeof getUserSessionById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserSessionById<TData = Awaited<ReturnType<typeof getUserSessionById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get user session by ID
 */

export function useGetUserSessionById<TData = Awaited<ReturnType<typeof getUserSessionById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserSessionByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update user session
 */
export const updateUserSession = (
    id: string,
    userSessionUpdateBody: UserSessionUpdateBody,
 ) => {
      
      
      return mainInstance<UserSessionResponse>(
      {url: `/api/v1/user-sessions/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: userSessionUpdateBody
    },
      );
    }
  


export const getUpdateUserSessionMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserSession>>, TError,{id: string;data: UserSessionUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateUserSession>>, TError,{id: string;data: UserSessionUpdateBody}, TContext> => {

const mutationKey = ['updateUserSession'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateUserSession>>, {id: string;data: UserSessionUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateUserSession(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateUserSessionMutationResult = NonNullable<Awaited<ReturnType<typeof updateUserSession>>>
    export type UpdateUserSessionMutationBody = UserSessionUpdateBody
    export type UpdateUserSessionMutationError = void

    /**
 * @summary Update user session
 */
export const useUpdateUserSession = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserSession>>, TError,{id: string;data: UserSessionUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateUserSession>>,
        TError,
        {id: string;data: UserSessionUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateUserSessionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete user session
 */
export const deleteUserSession = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteUserSession200>(
      {url: `/api/v1/user-sessions/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteUserSessionMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserSession>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteUserSession>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteUserSession'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteUserSession>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteUserSession(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteUserSessionMutationResult = NonNullable<Awaited<ReturnType<typeof deleteUserSession>>>
    
    export type DeleteUserSessionMutationError = void

    /**
 * @summary Delete user session
 */
export const useDeleteUserSession = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserSession>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteUserSession>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteUserSessionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    