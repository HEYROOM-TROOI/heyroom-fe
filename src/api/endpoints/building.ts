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
  BuildingDeleteResponse,
  BuildingListResponse,
  BuildingResponse,
  BuildingUpdateBody,
  ErrorResponse,
  GetBuildingsParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List buildings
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

    
export const getGetBuildingsQueryOptions = <TData = Awaited<ReturnType<typeof getBuildings>>, TError = ErrorResponse>(params?: GetBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBuildingsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBuildings>>> = ({ signal }) => getBuildings(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBuildingsQueryResult = NonNullable<Awaited<ReturnType<typeof getBuildings>>>
export type GetBuildingsQueryError = ErrorResponse


export function useGetBuildings<TData = Awaited<ReturnType<typeof getBuildings>>, TError = ErrorResponse>(
 params: undefined |  GetBuildingsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBuildings>>,
          TError,
          Awaited<ReturnType<typeof getBuildings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBuildings<TData = Awaited<ReturnType<typeof getBuildings>>, TError = ErrorResponse>(
 params?: GetBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBuildings>>,
          TError,
          Awaited<ReturnType<typeof getBuildings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBuildings<TData = Awaited<ReturnType<typeof getBuildings>>, TError = ErrorResponse>(
 params?: GetBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List buildings
 */

export function useGetBuildings<TData = Awaited<ReturnType<typeof getBuildings>>, TError = ErrorResponse>(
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
  


export const getCreateBuildingMutationOptions = <TError = ErrorResponse,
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
    export type CreateBuildingMutationError = ErrorResponse

    /**
 * @summary Create building
 */
export const useCreateBuilding = <TError = ErrorResponse,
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

    
export const getGetBuildingByIdQueryOptions = <TData = Awaited<ReturnType<typeof getBuildingById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBuildingByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBuildingById>>> = ({ signal }) => getBuildingById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBuildingByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getBuildingById>>>
export type GetBuildingByIdQueryError = ErrorResponse


export function useGetBuildingById<TData = Awaited<ReturnType<typeof getBuildingById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBuildingById>>,
          TError,
          Awaited<ReturnType<typeof getBuildingById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBuildingById<TData = Awaited<ReturnType<typeof getBuildingById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBuildingById>>,
          TError,
          Awaited<ReturnType<typeof getBuildingById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBuildingById<TData = Awaited<ReturnType<typeof getBuildingById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBuildingById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get building by ID
 */

export function useGetBuildingById<TData = Awaited<ReturnType<typeof getBuildingById>>, TError = ErrorResponse>(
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
      {url: `/api/v1/buildings/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: buildingUpdateBody
    },
      );
    }
  


export const getUpdateBuildingMutationOptions = <TError = ErrorResponse,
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
    export type UpdateBuildingMutationError = ErrorResponse

    /**
 * @summary Update building
 */
export const useUpdateBuilding = <TError = ErrorResponse,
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
 * @summary Replace building
 */
export const replaceBuilding = (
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
  


export const getReplaceBuildingMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceBuilding>>, TError,{id: string;data: BuildingUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof replaceBuilding>>, TError,{id: string;data: BuildingUpdateBody}, TContext> => {

const mutationKey = ['replaceBuilding'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof replaceBuilding>>, {id: string;data: BuildingUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  replaceBuilding(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReplaceBuildingMutationResult = NonNullable<Awaited<ReturnType<typeof replaceBuilding>>>
    export type ReplaceBuildingMutationBody = BuildingUpdateBody
    export type ReplaceBuildingMutationError = ErrorResponse

    /**
 * @summary Replace building
 */
export const useReplaceBuilding = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceBuilding>>, TError,{id: string;data: BuildingUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof replaceBuilding>>,
        TError,
        {id: string;data: BuildingUpdateBody},
        TContext
      > => {

      const mutationOptions = getReplaceBuildingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Soft delete building
 */
export const deleteBuilding = (
    id: string,
 ) => {
      
      
      return mainInstance<BuildingDeleteResponse>(
      {url: `/api/v1/buildings/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteBuildingMutationOptions = <TError = ErrorResponse,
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
    
    export type DeleteBuildingMutationError = ErrorResponse

    /**
 * @summary Soft delete building
 */
export const useDeleteBuilding = <TError = ErrorResponse,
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
    