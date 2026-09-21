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
  DeleteUserRoleDetail200,
  GetUserRoleDetailsParams,
  UserRoleDetailCreateBody,
  UserRoleDetailListResponse,
  UserRoleDetailResponse,
  UserRoleDetailUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all user role details
 */
export const getUserRoleDetails = (
    params?: GetUserRoleDetailsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserRoleDetailListResponse>(
      {url: `/api/v1/user-role-details`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetUserRoleDetailsQueryKey = (params?: GetUserRoleDetailsParams,) => {
    return [
    `/api/v1/user-role-details`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetUserRoleDetailsQueryOptions = <TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(params?: GetUserRoleDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserRoleDetailsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserRoleDetails>>> = ({ signal }) => getUserRoleDetails(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserRoleDetailsQueryResult = NonNullable<Awaited<ReturnType<typeof getUserRoleDetails>>>
export type GetUserRoleDetailsQueryError = void


export function useGetUserRoleDetails<TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(
 params: undefined |  GetUserRoleDetailsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleDetails>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleDetails>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleDetails<TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(
 params?: GetUserRoleDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleDetails>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleDetails>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleDetails<TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(
 params?: GetUserRoleDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all user role details
 */

export function useGetUserRoleDetails<TData = Awaited<ReturnType<typeof getUserRoleDetails>>, TError = void>(
 params?: GetUserRoleDetailsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetails>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserRoleDetailsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create user role detail
 */
export const createUserRoleDetail = (
    userRoleDetailCreateBody: UserRoleDetailCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserRoleDetailResponse>(
      {url: `/api/v1/user-role-details`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: userRoleDetailCreateBody, signal
    },
      );
    }
  


export const getCreateUserRoleDetailMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserRoleDetail>>, TError,{data: UserRoleDetailCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createUserRoleDetail>>, TError,{data: UserRoleDetailCreateBody}, TContext> => {

const mutationKey = ['createUserRoleDetail'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createUserRoleDetail>>, {data: UserRoleDetailCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createUserRoleDetail(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateUserRoleDetailMutationResult = NonNullable<Awaited<ReturnType<typeof createUserRoleDetail>>>
    export type CreateUserRoleDetailMutationBody = UserRoleDetailCreateBody
    export type CreateUserRoleDetailMutationError = void

    /**
 * @summary Create user role detail
 */
export const useCreateUserRoleDetail = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createUserRoleDetail>>, TError,{data: UserRoleDetailCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createUserRoleDetail>>,
        TError,
        {data: UserRoleDetailCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateUserRoleDetailMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get user role detail by ID
 */
export const getUserRoleDetailById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<UserRoleDetailResponse>(
      {url: `/api/v1/user-role-details/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetUserRoleDetailByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/user-role-details/${id}`
    ] as const;
    }

    
export const getGetUserRoleDetailByIdQueryOptions = <TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetUserRoleDetailByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getUserRoleDetailById>>> = ({ signal }) => getUserRoleDetailById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetUserRoleDetailByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getUserRoleDetailById>>>
export type GetUserRoleDetailByIdQueryError = void


export function useGetUserRoleDetailById<TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleDetailById>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleDetailById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleDetailById<TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getUserRoleDetailById>>,
          TError,
          Awaited<ReturnType<typeof getUserRoleDetailById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetUserRoleDetailById<TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get user role detail by ID
 */

export function useGetUserRoleDetailById<TData = Awaited<ReturnType<typeof getUserRoleDetailById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getUserRoleDetailById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetUserRoleDetailByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update user role detail
 */
export const updateUserRoleDetail = (
    id: string,
    userRoleDetailUpdateBody: UserRoleDetailUpdateBody,
 ) => {
      
      
      return mainInstance<UserRoleDetailResponse>(
      {url: `/api/v1/user-role-details/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: userRoleDetailUpdateBody
    },
      );
    }
  


export const getUpdateUserRoleDetailMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserRoleDetail>>, TError,{id: string;data: UserRoleDetailUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateUserRoleDetail>>, TError,{id: string;data: UserRoleDetailUpdateBody}, TContext> => {

const mutationKey = ['updateUserRoleDetail'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateUserRoleDetail>>, {id: string;data: UserRoleDetailUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateUserRoleDetail(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateUserRoleDetailMutationResult = NonNullable<Awaited<ReturnType<typeof updateUserRoleDetail>>>
    export type UpdateUserRoleDetailMutationBody = UserRoleDetailUpdateBody
    export type UpdateUserRoleDetailMutationError = void

    /**
 * @summary Update user role detail
 */
export const useUpdateUserRoleDetail = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateUserRoleDetail>>, TError,{id: string;data: UserRoleDetailUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateUserRoleDetail>>,
        TError,
        {id: string;data: UserRoleDetailUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateUserRoleDetailMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete user role detail
 */
export const deleteUserRoleDetail = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteUserRoleDetail200>(
      {url: `/api/v1/user-role-details/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteUserRoleDetailMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserRoleDetail>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteUserRoleDetail>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteUserRoleDetail'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteUserRoleDetail>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteUserRoleDetail(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteUserRoleDetailMutationResult = NonNullable<Awaited<ReturnType<typeof deleteUserRoleDetail>>>
    
    export type DeleteUserRoleDetailMutationError = void

    /**
 * @summary Delete user role detail
 */
export const useDeleteUserRoleDetail = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteUserRoleDetail>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteUserRoleDetail>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteUserRoleDetailMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    