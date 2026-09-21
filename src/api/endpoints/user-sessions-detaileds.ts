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
  DeleteUserSessionsDetailed200,
  GetUserSessionsDetailedsParams,
  UserSessionsDetailedCreateBody,
  UserSessionsDetailedListResponse,
  UserSessionsDetailedResponse,
  UserSessionsDetailedUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all user sessions detaileds
 */
export const getUserSessionsDetaileds = (
    params?: GetUserSessionsDetailedsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserSessionsDetailedListResponse>(
      {url: `/api/v1/user-sessions-detaileds`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetUserSessionsDetailedsQueryKey = (params?: GetUserSessionsDetailedsParams,) => {
    return [
    `/api/v1/user-sessions-detaileds`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetUserSessionsDetailedsQueryOptions = <TData = Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError = void>(params?: GetUserSessionsDetailedsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserSessionsDetailedsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserSessionsDetaileds>>> = ({ signal }) => getUserSessionsDetaileds(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserSessionsDetailedsQueryResult = NonNullable<Awaited<ReturnType<typeof getUserSessionsDetaileds>>>
export type GetUserSessionsDetailedsQueryError = void


export function useGetUserSessionsDetaileds<TData = Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError = void>(
 params: undefined |  GetUserSessionsDetailedsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserSessionsDetaileds>>,
          TError,
          Awaited<ReturnType<typeof getUserSessionsDetaileds>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserSessionsDetaileds<TData = Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError = void>(
 params?: GetUserSessionsDetailedsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserSessionsDetaileds>>,
          TError,
          Awaited<ReturnType<typeof getUserSessionsDetaileds>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserSessionsDetaileds<TData = Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError = void>(
 params?: GetUserSessionsDetailedsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all user sessions detaileds
 */

export function useGetUserSessionsDetaileds<TData = Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError = void>(
 params?: GetUserSessionsDetailedsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetaileds>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserSessionsDetailedsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create user sessions detailed
 */
export const createUserSessionsDetailed = (
    userSessionsDetailedCreateBody: UserSessionsDetailedCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserSessionsDetailedResponse>(
      {url: `/api/v1/user-sessions-detaileds`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: userSessionsDetailedCreateBody, signal
    },
      );
    }
  


export const getCreateUserSessionsDetailedMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserSessionsDetailed>>, TError,{data: UserSessionsDetailedCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createUserSessionsDetailed>>, TError,{data: UserSessionsDetailedCreateBody}, TContext> => {

const mutationKey = ['createUserSessionsDetailed'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createUserSessionsDetailed>>, {data: UserSessionsDetailedCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createUserSessionsDetailed(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateUserSessionsDetailedMutationResult = NonNullable<Awaited<ReturnType<typeof createUserSessionsDetailed>>>
    export type CreateUserSessionsDetailedMutationBody = UserSessionsDetailedCreateBody
    export type CreateUserSessionsDetailedMutationError = void

    /**
 * @summary Create user sessions detailed
 */
export const useCreateUserSessionsDetailed = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserSessionsDetailed>>, TError,{data: UserSessionsDetailedCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createUserSessionsDetailed>>,
        TError,
        {data: UserSessionsDetailedCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateUserSessionsDetailedMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get user sessions detailed by ID
 */
export const getUserSessionsDetailedById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserSessionsDetailedResponse>(
      {url: `/api/v1/user-sessions-detaileds/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetUserSessionsDetailedByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/user-sessions-detaileds/${id}`
    ] as const;
    }

    
export const getGetUserSessionsDetailedByIdQueryOptions = <TData = Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserSessionsDetailedByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserSessionsDetailedById>>> = ({ signal }) => getUserSessionsDetailedById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserSessionsDetailedByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getUserSessionsDetailedById>>>
export type GetUserSessionsDetailedByIdQueryError = void


export function useGetUserSessionsDetailedById<TData = Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserSessionsDetailedById>>,
          TError,
          Awaited<ReturnType<typeof getUserSessionsDetailedById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserSessionsDetailedById<TData = Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserSessionsDetailedById>>,
          TError,
          Awaited<ReturnType<typeof getUserSessionsDetailedById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserSessionsDetailedById<TData = Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get user sessions detailed by ID
 */

export function useGetUserSessionsDetailedById<TData = Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserSessionsDetailedById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserSessionsDetailedByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update user sessions detailed
 */
export const updateUserSessionsDetailed = (
    id: string,
    userSessionsDetailedUpdateBody: UserSessionsDetailedUpdateBody,
 ) => {
      
      
      return mainInstance<UserSessionsDetailedResponse>(
      {url: `/api/v1/user-sessions-detaileds/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: userSessionsDetailedUpdateBody
    },
      );
    }
  


export const getUpdateUserSessionsDetailedMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserSessionsDetailed>>, TError,{id: string;data: UserSessionsDetailedUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateUserSessionsDetailed>>, TError,{id: string;data: UserSessionsDetailedUpdateBody}, TContext> => {

const mutationKey = ['updateUserSessionsDetailed'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateUserSessionsDetailed>>, {id: string;data: UserSessionsDetailedUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateUserSessionsDetailed(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateUserSessionsDetailedMutationResult = NonNullable<Awaited<ReturnType<typeof updateUserSessionsDetailed>>>
    export type UpdateUserSessionsDetailedMutationBody = UserSessionsDetailedUpdateBody
    export type UpdateUserSessionsDetailedMutationError = void

    /**
 * @summary Update user sessions detailed
 */
export const useUpdateUserSessionsDetailed = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserSessionsDetailed>>, TError,{id: string;data: UserSessionsDetailedUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateUserSessionsDetailed>>,
        TError,
        {id: string;data: UserSessionsDetailedUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateUserSessionsDetailedMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete user sessions detailed
 */
export const deleteUserSessionsDetailed = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteUserSessionsDetailed200>(
      {url: `/api/v1/user-sessions-detaileds/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteUserSessionsDetailedMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserSessionsDetailed>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteUserSessionsDetailed>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteUserSessionsDetailed'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteUserSessionsDetailed>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteUserSessionsDetailed(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteUserSessionsDetailedMutationResult = NonNullable<Awaited<ReturnType<typeof deleteUserSessionsDetailed>>>
    
    export type DeleteUserSessionsDetailedMutationError = void

    /**
 * @summary Delete user sessions detailed
 */
export const useDeleteUserSessionsDetailed = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserSessionsDetailed>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteUserSessionsDetailed>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteUserSessionsDetailedMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    