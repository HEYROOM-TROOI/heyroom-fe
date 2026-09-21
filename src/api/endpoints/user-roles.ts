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
  DeleteUserRole200,
  GetUserRolesParams,
  UserRoleCreateBody,
  UserRoleListResponse,
  UserRoleResponse,
  UserRoleUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all user roles
 */
export const getUserRoles = (
    params?: GetUserRolesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserRoleListResponse>(
      {url: `/api/v1/user-roles`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetUserRolesQueryKey = (params?: GetUserRolesParams,) => {
    return [
    `/api/v1/user-roles`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetUserRolesQueryOptions = <TData = Awaited<ReturnType<typeof getUserRoles>>, TError = void>(params?: GetUserRolesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoles>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserRolesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserRoles>>> = ({ signal }) => getUserRoles(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserRoles>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserRolesQueryResult = NonNullable<Awaited<ReturnType<typeof getUserRoles>>>
export type GetUserRolesQueryError = void


export function useGetUserRoles<TData = Awaited<ReturnType<typeof getUserRoles>>, TError = void>(
 params: undefined |  GetUserRolesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoles>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoles>>,
          TError,
          Awaited<ReturnType<typeof getUserRoles>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoles<TData = Awaited<ReturnType<typeof getUserRoles>>, TError = void>(
 params?: GetUserRolesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoles>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoles>>,
          TError,
          Awaited<ReturnType<typeof getUserRoles>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoles<TData = Awaited<ReturnType<typeof getUserRoles>>, TError = void>(
 params?: GetUserRolesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoles>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all user roles
 */

export function useGetUserRoles<TData = Awaited<ReturnType<typeof getUserRoles>>, TError = void>(
 params?: GetUserRolesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoles>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserRolesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create user role
 */
export const createUserRole = (
    userRoleCreateBody: UserRoleCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserRoleResponse>(
      {url: `/api/v1/user-roles`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: userRoleCreateBody, signal
    },
      );
    }
  


export const getCreateUserRoleMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserRole>>, TError,{data: UserRoleCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createUserRole>>, TError,{data: UserRoleCreateBody}, TContext> => {

const mutationKey = ['createUserRole'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createUserRole>>, {data: UserRoleCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createUserRole(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateUserRoleMutationResult = NonNullable<Awaited<ReturnType<typeof createUserRole>>>
    export type CreateUserRoleMutationBody = UserRoleCreateBody
    export type CreateUserRoleMutationError = void

    /**
 * @summary Create user role
 */
export const useCreateUserRole = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserRole>>, TError,{data: UserRoleCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createUserRole>>,
        TError,
        {data: UserRoleCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateUserRoleMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get user role by ID
 */
export const getUserRoleById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserRoleResponse>(
      {url: `/api/v1/user-roles/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetUserRoleByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/user-roles/${id}`
    ] as const;
    }

    
export const getGetUserRoleByIdQueryOptions = <TData = Awaited<ReturnType<typeof getUserRoleById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserRoleByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserRoleById>>> = ({ signal }) => getUserRoleById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserRoleById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserRoleByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getUserRoleById>>>
export type GetUserRoleByIdQueryError = void


export function useGetUserRoleById<TData = Awaited<ReturnType<typeof getUserRoleById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleById>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleById<TData = Awaited<ReturnType<typeof getUserRoleById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleById>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleById<TData = Awaited<ReturnType<typeof getUserRoleById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get user role by ID
 */

export function useGetUserRoleById<TData = Awaited<ReturnType<typeof getUserRoleById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserRoleByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update user role
 */
export const updateUserRole = (
    id: string,
    userRoleUpdateBody: UserRoleUpdateBody,
 ) => {
      
      
      return mainInstance<UserRoleResponse>(
      {url: `/api/v1/user-roles/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: userRoleUpdateBody
    },
      );
    }
  


export const getUpdateUserRoleMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserRole>>, TError,{id: string;data: UserRoleUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateUserRole>>, TError,{id: string;data: UserRoleUpdateBody}, TContext> => {

const mutationKey = ['updateUserRole'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateUserRole>>, {id: string;data: UserRoleUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateUserRole(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateUserRoleMutationResult = NonNullable<Awaited<ReturnType<typeof updateUserRole>>>
    export type UpdateUserRoleMutationBody = UserRoleUpdateBody
    export type UpdateUserRoleMutationError = void

    /**
 * @summary Update user role
 */
export const useUpdateUserRole = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserRole>>, TError,{id: string;data: UserRoleUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateUserRole>>,
        TError,
        {id: string;data: UserRoleUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateUserRoleMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete user role
 */
export const deleteUserRole = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteUserRole200>(
      {url: `/api/v1/user-roles/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteUserRoleMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserRole>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteUserRole>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteUserRole'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteUserRole>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteUserRole(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteUserRoleMutationResult = NonNullable<Awaited<ReturnType<typeof deleteUserRole>>>
    
    export type DeleteUserRoleMutationError = void

    /**
 * @summary Delete user role
 */
export const useDeleteUserRole = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserRole>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteUserRole>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteUserRoleMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    