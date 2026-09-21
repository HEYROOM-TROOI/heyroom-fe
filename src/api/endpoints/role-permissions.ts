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
  DeleteRolePermission200,
  ErrorResponse,
  GetRolePermissionsParams,
  RolePermissionArrayResponse,
  RolePermissionBulkAssignBody,
  RolePermissionCreateBody,
  RolePermissionListResponse,
  RolePermissionResponse,
  RolePermissionUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Retrieve a list of role-permission assignments with pagination, filtering and sorting. Admin only.
 * @summary Get role-permission assignments
 */
export const getRolePermissions = (
    params?: GetRolePermissionsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RolePermissionListResponse>(
      {url: `/api/v1/role-permissions`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetRolePermissionsQueryKey = (params?: GetRolePermissionsParams,) => {
    return [
    `/api/v1/role-permissions`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetRolePermissionsQueryOptions = <TData = Awaited<ReturnType<typeof getRolePermissions>>, TError = ErrorResponse>(params?: GetRolePermissionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissions>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRolePermissionsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRolePermissions>>> = ({ signal }) => getRolePermissions(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRolePermissions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRolePermissionsQueryResult = NonNullable<Awaited<ReturnType<typeof getRolePermissions>>>
export type GetRolePermissionsQueryError = ErrorResponse


export function useGetRolePermissions<TData = Awaited<ReturnType<typeof getRolePermissions>>, TError = ErrorResponse>(
 params: undefined |  GetRolePermissionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRolePermissions>>,
          TError,
          Awaited<ReturnType<typeof getRolePermissions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRolePermissions<TData = Awaited<ReturnType<typeof getRolePermissions>>, TError = ErrorResponse>(
 params?: GetRolePermissionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRolePermissions>>,
          TError,
          Awaited<ReturnType<typeof getRolePermissions>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRolePermissions<TData = Awaited<ReturnType<typeof getRolePermissions>>, TError = ErrorResponse>(
 params?: GetRolePermissionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissions>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get role-permission assignments
 */

export function useGetRolePermissions<TData = Awaited<ReturnType<typeof getRolePermissions>>, TError = ErrorResponse>(
 params?: GetRolePermissionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissions>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetRolePermissionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create role permission
 */
export const createRolePermission = (
    rolePermissionCreateBody: RolePermissionCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RolePermissionResponse>(
      {url: `/api/v1/role-permissions`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: rolePermissionCreateBody, signal
    },
      );
    }
  


export const getCreateRolePermissionMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRolePermission>>, TError,{data: RolePermissionCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createRolePermission>>, TError,{data: RolePermissionCreateBody}, TContext> => {

const mutationKey = ['createRolePermission'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createRolePermission>>, {data: RolePermissionCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createRolePermission(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateRolePermissionMutationResult = NonNullable<Awaited<ReturnType<typeof createRolePermission>>>
    export type CreateRolePermissionMutationBody = RolePermissionCreateBody
    export type CreateRolePermissionMutationError = void

    /**
 * @summary Create role permission
 */
export const useCreateRolePermission = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRolePermission>>, TError,{data: RolePermissionCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createRolePermission>>,
        TError,
        {data: RolePermissionCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateRolePermissionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get role permission by ID
 */
export const getRolePermissionById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RolePermissionResponse>(
      {url: `/api/v1/role-permissions/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetRolePermissionByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/role-permissions/${id}`
    ] as const;
    }

    
export const getGetRolePermissionByIdQueryOptions = <TData = Awaited<ReturnType<typeof getRolePermissionById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissionById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRolePermissionByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRolePermissionById>>> = ({ signal }) => getRolePermissionById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRolePermissionById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRolePermissionByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getRolePermissionById>>>
export type GetRolePermissionByIdQueryError = void


export function useGetRolePermissionById<TData = Awaited<ReturnType<typeof getRolePermissionById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissionById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRolePermissionById>>,
          TError,
          Awaited<ReturnType<typeof getRolePermissionById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRolePermissionById<TData = Awaited<ReturnType<typeof getRolePermissionById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissionById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRolePermissionById>>,
          TError,
          Awaited<ReturnType<typeof getRolePermissionById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRolePermissionById<TData = Awaited<ReturnType<typeof getRolePermissionById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissionById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get role permission by ID
 */

export function useGetRolePermissionById<TData = Awaited<ReturnType<typeof getRolePermissionById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRolePermissionById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetRolePermissionByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update role permission
 */
export const updateRolePermission = (
    id: string,
    rolePermissionUpdateBody: RolePermissionUpdateBody,
 ) => {
      
      
      return mainInstance<RolePermissionResponse>(
      {url: `/api/v1/role-permissions/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: rolePermissionUpdateBody
    },
      );
    }
  


export const getUpdateRolePermissionMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRolePermission>>, TError,{id: string;data: RolePermissionUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateRolePermission>>, TError,{id: string;data: RolePermissionUpdateBody}, TContext> => {

const mutationKey = ['updateRolePermission'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateRolePermission>>, {id: string;data: RolePermissionUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateRolePermission(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateRolePermissionMutationResult = NonNullable<Awaited<ReturnType<typeof updateRolePermission>>>
    export type UpdateRolePermissionMutationBody = RolePermissionUpdateBody
    export type UpdateRolePermissionMutationError = void

    /**
 * @summary Update role permission
 */
export const useUpdateRolePermission = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRolePermission>>, TError,{id: string;data: RolePermissionUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateRolePermission>>,
        TError,
        {id: string;data: RolePermissionUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateRolePermissionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete role permission
 */
export const deleteRolePermission = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteRolePermission200>(
      {url: `/api/v1/role-permissions/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteRolePermissionMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteRolePermission>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteRolePermission>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteRolePermission'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteRolePermission>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteRolePermission(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteRolePermissionMutationResult = NonNullable<Awaited<ReturnType<typeof deleteRolePermission>>>
    
    export type DeleteRolePermissionMutationError = void

    /**
 * @summary Delete role permission
 */
export const useDeleteRolePermission = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteRolePermission>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteRolePermission>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteRolePermissionMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Assign multiple permissions to a role at once
 * @summary Bulk assign permissions to a role
 */
export const assignPermissionsToRole = (
    roleId: string,
    rolePermissionBulkAssignBody: RolePermissionBulkAssignBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RolePermissionArrayResponse>(
      {url: `/api/v1/role-permissions/${roleId}/assign`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: rolePermissionBulkAssignBody, signal
    },
      );
    }
  


export const getAssignPermissionsToRoleMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof assignPermissionsToRole>>, TError,{roleId: string;data: RolePermissionBulkAssignBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof assignPermissionsToRole>>, TError,{roleId: string;data: RolePermissionBulkAssignBody}, TContext> => {

const mutationKey = ['assignPermissionsToRole'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof assignPermissionsToRole>>, {roleId: string;data: RolePermissionBulkAssignBody}> = (props) => {
          const {roleId,data} = props ?? {};

          return  assignPermissionsToRole(roleId,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type AssignPermissionsToRoleMutationResult = NonNullable<Awaited<ReturnType<typeof assignPermissionsToRole>>>
    export type AssignPermissionsToRoleMutationBody = RolePermissionBulkAssignBody
    export type AssignPermissionsToRoleMutationError = ErrorResponse

    /**
 * @summary Bulk assign permissions to a role
 */
export const useAssignPermissionsToRole = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof assignPermissionsToRole>>, TError,{roleId: string;data: RolePermissionBulkAssignBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof assignPermissionsToRole>>,
        TError,
        {roleId: string;data: RolePermissionBulkAssignBody},
        TContext
      > => {

      const mutationOptions = getAssignPermissionsToRoleMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Replace all permissions of a role with a new set of permissions
 * @summary Update role permissions
 */
export const updateRolePermissions = (
    roleId: string,
    rolePermissionBulkAssignBody: RolePermissionBulkAssignBody,
 ) => {
      
      
      return mainInstance<RolePermissionArrayResponse>(
      {url: `/api/v1/role-permissions/${roleId}/assign`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: rolePermissionBulkAssignBody
    },
      );
    }
  


export const getUpdateRolePermissionsMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRolePermissions>>, TError,{roleId: string;data: RolePermissionBulkAssignBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateRolePermissions>>, TError,{roleId: string;data: RolePermissionBulkAssignBody}, TContext> => {

const mutationKey = ['updateRolePermissions'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateRolePermissions>>, {roleId: string;data: RolePermissionBulkAssignBody}> = (props) => {
          const {roleId,data} = props ?? {};

          return  updateRolePermissions(roleId,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateRolePermissionsMutationResult = NonNullable<Awaited<ReturnType<typeof updateRolePermissions>>>
    export type UpdateRolePermissionsMutationBody = RolePermissionBulkAssignBody
    export type UpdateRolePermissionsMutationError = ErrorResponse

    /**
 * @summary Update role permissions
 */
export const useUpdateRolePermissions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRolePermissions>>, TError,{roleId: string;data: RolePermissionBulkAssignBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateRolePermissions>>,
        TError,
        {roleId: string;data: RolePermissionBulkAssignBody},
        TContext
      > => {

      const mutationOptions = getUpdateRolePermissionsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    