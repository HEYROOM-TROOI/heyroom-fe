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
  DeletePermission200,
  ErrorResponse,
  GetPermissionsParams,
  PermissionListResponse,
  PermissionMutateBody,
  PermissionResponse,
  PermissionUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all permissions
 */
export const getPermissions = (
    params?: GetPermissionsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PermissionListResponse>(
      {url: `/api/v1/permissions`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetPermissionsQueryKey = (params?: GetPermissionsParams,) => {
    return [
    `/api/v1/permissions`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetPermissionsQueryOptions = <TData = Awaited<ReturnType<typeof getPermissions>>, TError = ErrorResponse>(params?: GetPermissionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissions>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPermissionsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPermissions>>> = ({ signal }) => getPermissions(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPermissions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPermissionsQueryResult = NonNullable<Awaited<ReturnType<typeof getPermissions>>>
export type GetPermissionsQueryError = ErrorResponse


export function useGetPermissions<TData = Awaited<ReturnType<typeof getPermissions>>, TError = ErrorResponse>(
 params: undefined |  GetPermissionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPermissions>>,
          TError,
          Awaited<ReturnType<typeof getPermissions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPermissions<TData = Awaited<ReturnType<typeof getPermissions>>, TError = ErrorResponse>(
 params?: GetPermissionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPermissions>>,
          TError,
          Awaited<ReturnType<typeof getPermissions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPermissions<TData = Awaited<ReturnType<typeof getPermissions>>, TError = ErrorResponse>(
 params?: GetPermissionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissions>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all permissions
 */

export function useGetPermissions<TData = Awaited<ReturnType<typeof getPermissions>>, TError = ErrorResponse>(
 params?: GetPermissionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissions>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPermissionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create a permission
 */
export const createPermission = (
    permissionMutateBody: PermissionMutateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PermissionResponse>(
      {url: `/api/v1/permissions`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: permissionMutateBody, signal
    },
      );
    }
  


export const getCreatePermissionMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPermission>>, TError,{data: PermissionMutateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createPermission>>, TError,{data: PermissionMutateBody}, TContext> => {

const mutationKey = ['createPermission'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createPermission>>, {data: PermissionMutateBody}> = (props) => {
          const {data} = props ?? {};

          return  createPermission(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreatePermissionMutationResult = NonNullable<Awaited<ReturnType<typeof createPermission>>>
    export type CreatePermissionMutationBody = PermissionMutateBody
    export type CreatePermissionMutationError = ErrorResponse

    /**
 * @summary Create a permission
 */
export const useCreatePermission = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createPermission>>, TError,{data: PermissionMutateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createPermission>>,
        TError,
        {data: PermissionMutateBody},
        TContext
      > => {

      const mutationOptions = getCreatePermissionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get permission by ID
 */
export const getPermissionById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PermissionResponse>(
      {url: `/api/v1/permissions/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetPermissionByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/permissions/${id}`
    ] as const;
    }

    
export const getGetPermissionByIdQueryOptions = <TData = Awaited<ReturnType<typeof getPermissionById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissionById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPermissionByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPermissionById>>> = ({ signal }) => getPermissionById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPermissionById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPermissionByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getPermissionById>>>
export type GetPermissionByIdQueryError = ErrorResponse


export function useGetPermissionById<TData = Awaited<ReturnType<typeof getPermissionById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissionById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPermissionById>>,
          TError,
          Awaited<ReturnType<typeof getPermissionById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPermissionById<TData = Awaited<ReturnType<typeof getPermissionById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissionById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPermissionById>>,
          TError,
          Awaited<ReturnType<typeof getPermissionById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPermissionById<TData = Awaited<ReturnType<typeof getPermissionById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissionById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get permission by ID
 */

export function useGetPermissionById<TData = Awaited<ReturnType<typeof getPermissionById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPermissionById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPermissionByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update permission
 */
export const updatePermission = (
    id: string,
    permissionUpdateBody: PermissionUpdateBody,
 ) => {
      
      
      return mainInstance<PermissionResponse>(
      {url: `/api/v1/permissions/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: permissionUpdateBody
    },
      );
    }
  


export const getUpdatePermissionMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updatePermission>>, TError,{id: string;data: PermissionUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updatePermission>>, TError,{id: string;data: PermissionUpdateBody}, TContext> => {

const mutationKey = ['updatePermission'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updatePermission>>, {id: string;data: PermissionUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updatePermission(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdatePermissionMutationResult = NonNullable<Awaited<ReturnType<typeof updatePermission>>>
    export type UpdatePermissionMutationBody = PermissionUpdateBody
    export type UpdatePermissionMutationError = void

    /**
 * @summary Update permission
 */
export const useUpdatePermission = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updatePermission>>, TError,{id: string;data: PermissionUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updatePermission>>,
        TError,
        {id: string;data: PermissionUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdatePermissionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete permission
 */
export const deletePermission = (
    id: string,
 ) => {
      
      
      return mainInstance<DeletePermission200>(
      {url: `/api/v1/permissions/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeletePermissionMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deletePermission>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deletePermission>>, TError,{id: string}, TContext> => {

const mutationKey = ['deletePermission'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deletePermission>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deletePermission(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeletePermissionMutationResult = NonNullable<Awaited<ReturnType<typeof deletePermission>>>
    
    export type DeletePermissionMutationError = ErrorResponse

    /**
 * @summary Delete permission
 */
export const useDeletePermission = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deletePermission>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deletePermission>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeletePermissionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    