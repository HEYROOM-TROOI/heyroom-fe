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
  ActiveUserCreateBody,
  ActiveUserListResponse,
  ActiveUserResponse,
  ActiveUserUpdateBody,
  DeleteActiveUser200,
  GetActiveUsersParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all active users
 */
export const getActiveUsers = (
    params?: GetActiveUsersParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ActiveUserListResponse>(
      {url: `/api/v1/active-users`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetActiveUsersQueryKey = (params?: GetActiveUsersParams,) => {
    return [
    `/api/v1/active-users`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetActiveUsersQueryOptions = <TData = Awaited<ReturnType<typeof getActiveUsers>>, TError = void>(params?: GetActiveUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUsers>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetActiveUsersQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getActiveUsers>>> = ({ signal }) => getActiveUsers(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getActiveUsers>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetActiveUsersQueryResult = NonNullable<Awaited<ReturnType<typeof getActiveUsers>>>
export type GetActiveUsersQueryError = void


export function useGetActiveUsers<TData = Awaited<ReturnType<typeof getActiveUsers>>, TError = void>(
 params: undefined |  GetActiveUsersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUsers>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getActiveUsers>>,
          TError,
          Awaited<ReturnType<typeof getActiveUsers>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetActiveUsers<TData = Awaited<ReturnType<typeof getActiveUsers>>, TError = void>(
 params?: GetActiveUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUsers>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getActiveUsers>>,
          TError,
          Awaited<ReturnType<typeof getActiveUsers>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetActiveUsers<TData = Awaited<ReturnType<typeof getActiveUsers>>, TError = void>(
 params?: GetActiveUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUsers>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all active users
 */

export function useGetActiveUsers<TData = Awaited<ReturnType<typeof getActiveUsers>>, TError = void>(
 params?: GetActiveUsersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUsers>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetActiveUsersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create active user
 */
export const createActiveUser = (
    activeUserCreateBody: ActiveUserCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ActiveUserResponse>(
      {url: `/api/v1/active-users`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: activeUserCreateBody, signal
    },
      );
    }
  


export const getCreateActiveUserMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createActiveUser>>, TError,{data: ActiveUserCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createActiveUser>>, TError,{data: ActiveUserCreateBody}, TContext> => {

const mutationKey = ['createActiveUser'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createActiveUser>>, {data: ActiveUserCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createActiveUser(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateActiveUserMutationResult = NonNullable<Awaited<ReturnType<typeof createActiveUser>>>
    export type CreateActiveUserMutationBody = ActiveUserCreateBody
    export type CreateActiveUserMutationError = void

    /**
 * @summary Create active user
 */
export const useCreateActiveUser = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createActiveUser>>, TError,{data: ActiveUserCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createActiveUser>>,
        TError,
        {data: ActiveUserCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateActiveUserMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get active user by ID
 */
export const getActiveUserById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ActiveUserResponse>(
      {url: `/api/v1/active-users/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetActiveUserByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/active-users/${id}`
    ] as const;
    }

    
export const getGetActiveUserByIdQueryOptions = <TData = Awaited<ReturnType<typeof getActiveUserById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUserById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetActiveUserByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getActiveUserById>>> = ({ signal }) => getActiveUserById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getActiveUserById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetActiveUserByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getActiveUserById>>>
export type GetActiveUserByIdQueryError = void


export function useGetActiveUserById<TData = Awaited<ReturnType<typeof getActiveUserById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUserById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getActiveUserById>>,
          TError,
          Awaited<ReturnType<typeof getActiveUserById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetActiveUserById<TData = Awaited<ReturnType<typeof getActiveUserById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUserById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getActiveUserById>>,
          TError,
          Awaited<ReturnType<typeof getActiveUserById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetActiveUserById<TData = Awaited<ReturnType<typeof getActiveUserById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUserById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get active user by ID
 */

export function useGetActiveUserById<TData = Awaited<ReturnType<typeof getActiveUserById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getActiveUserById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetActiveUserByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update active user
 */
export const updateActiveUser = (
    id: string,
    activeUserUpdateBody: ActiveUserUpdateBody,
 ) => {
      
      
      return mainInstance<ActiveUserResponse>(
      {url: `/api/v1/active-users/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: activeUserUpdateBody
    },
      );
    }
  


export const getUpdateActiveUserMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateActiveUser>>, TError,{id: string;data: ActiveUserUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateActiveUser>>, TError,{id: string;data: ActiveUserUpdateBody}, TContext> => {

const mutationKey = ['updateActiveUser'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateActiveUser>>, {id: string;data: ActiveUserUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateActiveUser(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateActiveUserMutationResult = NonNullable<Awaited<ReturnType<typeof updateActiveUser>>>
    export type UpdateActiveUserMutationBody = ActiveUserUpdateBody
    export type UpdateActiveUserMutationError = void

    /**
 * @summary Update active user
 */
export const useUpdateActiveUser = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateActiveUser>>, TError,{id: string;data: ActiveUserUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateActiveUser>>,
        TError,
        {id: string;data: ActiveUserUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateActiveUserMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete active user
 */
export const deleteActiveUser = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteActiveUser200>(
      {url: `/api/v1/active-users/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteActiveUserMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteActiveUser>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteActiveUser>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteActiveUser'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteActiveUser>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteActiveUser(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteActiveUserMutationResult = NonNullable<Awaited<ReturnType<typeof deleteActiveUser>>>
    
    export type DeleteActiveUserMutationError = void

    /**
 * @summary Delete active user
 */
export const useDeleteActiveUser = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteActiveUser>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteActiveUser>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteActiveUserMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    