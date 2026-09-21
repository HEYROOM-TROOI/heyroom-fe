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
  BuildingCreateBody,
  BuildingListResponse,
  BuildingResponse,
  BuildingUpdateBody,
  DeleteBuilding200,
  ForceDeleteBuilding200,
  GetBuildingsParams,
  RestoreBuilding200,
  RestoreBuildingParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Returns list of buildings. By default, soft-deleted records are excluded (deleted_at==null). To include soft-deleted records, omit the filters parameter or use filters=deleted_at!=null.
 * @summary Get all buildings
 */
export const getBuildings = (
    params?: GetBuildingsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BuildingListResponse>(
      {url: `/api/v1/buildings`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetBuildingsQueryKey = (params?: GetBuildingsParams,) => {
    return [
    `/api/v1/buildings`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetBuildingsQueryOptions = <TData = Awaited<ReturnType<typeof getBuildings>>, TError = void>(params?: GetBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBuildingsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBuildings>>> = ({ signal }) => getBuildings(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBuildingsQueryResult = NonNullable<Awaited<ReturnType<typeof getBuildings>>>
export type GetBuildingsQueryError = void


export function useGetBuildings<TData = Awaited<ReturnType<typeof getBuildings>>, TError = void>(
 params: undefined |  GetBuildingsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBuildings>>,
          TError,
          Awaited<ReturnType<typeof getBuildings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBuildings<TData = Awaited<ReturnType<typeof getBuildings>>, TError = void>(
 params?: GetBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBuildings>>,
          TError,
          Awaited<ReturnType<typeof getBuildings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBuildings<TData = Awaited<ReturnType<typeof getBuildings>>, TError = void>(
 params?: GetBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all buildings
 */

export function useGetBuildings<TData = Awaited<ReturnType<typeof getBuildings>>, TError = void>(
 params?: GetBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetBuildingsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create building
 */
export const createBuilding = (
    buildingCreateBody: BuildingCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BuildingResponse>(
      {url: `/api/v1/buildings`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: buildingCreateBody, signal
    },
      );
    }
  


export const getCreateBuildingMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createBuilding>>, TError,{data: BuildingCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createBuilding>>, TError,{data: BuildingCreateBody}, TContext> => {

const mutationKey = ['createBuilding'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createBuilding>>, {data: BuildingCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createBuilding(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateBuildingMutationResult = NonNullable<Awaited<ReturnType<typeof createBuilding>>>
    export type CreateBuildingMutationBody = BuildingCreateBody
    export type CreateBuildingMutationError = void

    /**
 * @summary Create building
 */
export const useCreateBuilding = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createBuilding>>, TError,{data: BuildingCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createBuilding>>,
        TError,
        {data: BuildingCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateBuildingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get building by ID
 */
export const getBuildingById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BuildingResponse>(
      {url: `/api/v1/buildings/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetBuildingByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/buildings/${id}`
    ] as const;
    }

    
export const getGetBuildingByIdQueryOptions = <TData = Awaited<ReturnType<typeof getBuildingById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBuildingByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBuildingById>>> = ({ signal }) => getBuildingById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBuildingByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getBuildingById>>>
export type GetBuildingByIdQueryError = void


export function useGetBuildingById<TData = Awaited<ReturnType<typeof getBuildingById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBuildingById>>,
          TError,
          Awaited<ReturnType<typeof getBuildingById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBuildingById<TData = Awaited<ReturnType<typeof getBuildingById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBuildingById>>,
          TError,
          Awaited<ReturnType<typeof getBuildingById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBuildingById<TData = Awaited<ReturnType<typeof getBuildingById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get building by ID
 */

export function useGetBuildingById<TData = Awaited<ReturnType<typeof getBuildingById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetBuildingByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update building
 */
export const updateBuilding = (
    id: string,
    buildingUpdateBody: BuildingUpdateBody,
 ) => {
      
      
      return mainInstance<BuildingResponse>(
      {url: `/api/v1/buildings/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: buildingUpdateBody
    },
      );
    }
  


export const getUpdateBuildingMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateBuilding>>, TError,{id: string;data: BuildingUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateBuilding>>, TError,{id: string;data: BuildingUpdateBody}, TContext> => {

const mutationKey = ['updateBuilding'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateBuilding>>, {id: string;data: BuildingUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateBuilding(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateBuildingMutationResult = NonNullable<Awaited<ReturnType<typeof updateBuilding>>>
    export type UpdateBuildingMutationBody = BuildingUpdateBody
    export type UpdateBuildingMutationError = void

    /**
 * @summary Update building
 */
export const useUpdateBuilding = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateBuilding>>, TError,{id: string;data: BuildingUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateBuilding>>,
        TError,
        {id: string;data: BuildingUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateBuildingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete building
 */
export const deleteBuilding = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteBuilding200>(
      {url: `/api/v1/buildings/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteBuildingMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteBuilding>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteBuilding>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteBuilding'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteBuilding>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteBuilding(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteBuildingMutationResult = NonNullable<Awaited<ReturnType<typeof deleteBuilding>>>
    
    export type DeleteBuildingMutationError = void

    /**
 * @summary Delete building
 */
export const useDeleteBuilding = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteBuilding>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteBuilding>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteBuildingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Restores a soft-deleted building by setting deleted_at = null. Use force=true to bypass unique constraint checks.
 * @summary Restore a soft-deleted building
 */
export const restoreBuilding = (
    id: string,
    params?: RestoreBuildingParams,
 ) => {
      
      
      return mainInstance<RestoreBuilding200>(
      {url: `/api/v1/buildings/${id}/restore`, method: 'PUT',
        params
    },
      );
    }
  


export const getRestoreBuildingMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreBuilding>>, TError,{id: string;params?: RestoreBuildingParams}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof restoreBuilding>>, TError,{id: string;params?: RestoreBuildingParams}, TContext> => {

const mutationKey = ['restoreBuilding'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof restoreBuilding>>, {id: string;params?: RestoreBuildingParams}> = (props) => {
          const {id,params} = props ?? {};

          return  restoreBuilding(id,params,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RestoreBuildingMutationResult = NonNullable<Awaited<ReturnType<typeof restoreBuilding>>>
    
    export type RestoreBuildingMutationError = void

    /**
 * @summary Restore a soft-deleted building
 */
export const useRestoreBuilding = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreBuilding>>, TError,{id: string;params?: RestoreBuildingParams}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof restoreBuilding>>,
        TError,
        {id: string;params?: RestoreBuildingParams},
        TContext
      > => {

      const mutationOptions = getRestoreBuildingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Permanently deletes a building from the database. Cannot be undone.
 * @summary Permanently delete a building
 */
export const forceDeleteBuilding = (
    id: string,
 ) => {
      
      
      return mainInstance<ForceDeleteBuilding200>(
      {url: `/api/v1/buildings/${id}/force`, method: 'DELETE'
    },
      );
    }
  


export const getForceDeleteBuildingMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteBuilding>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof forceDeleteBuilding>>, TError,{id: string}, TContext> => {

const mutationKey = ['forceDeleteBuilding'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof forceDeleteBuilding>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  forceDeleteBuilding(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ForceDeleteBuildingMutationResult = NonNullable<Awaited<ReturnType<typeof forceDeleteBuilding>>>
    
    export type ForceDeleteBuildingMutationError = void

    /**
 * @summary Permanently delete a building
 */
export const useForceDeleteBuilding = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteBuilding>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof forceDeleteBuilding>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getForceDeleteBuildingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    