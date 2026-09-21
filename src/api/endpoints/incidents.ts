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
  DeleteIncident200,
  GetIncidentsParams,
  IncidentBaseEditSyncBody,
  IncidentBaseEditSyncResponse,
  IncidentBaseSyncAllResponse,
  IncidentBaseSyncResponse,
  IncidentCreateBody,
  IncidentListResponse,
  IncidentResponse,
  IncidentUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Synchronize pending incident updates to Base Workflow
 */
export const syncIncidentUpdatesToBase = (
    incidentBaseEditSyncBody: IncidentBaseEditSyncBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentBaseEditSyncResponse>(
      {url: `/api/v1/incidents/sync-updates-to-base`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentBaseEditSyncBody, signal
    },
      );
    }
  


export const getSyncIncidentUpdatesToBaseMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof syncIncidentUpdatesToBase>>, TError,{data: IncidentBaseEditSyncBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof syncIncidentUpdatesToBase>>, TError,{data: IncidentBaseEditSyncBody}, TContext> => {

const mutationKey = ['syncIncidentUpdatesToBase'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof syncIncidentUpdatesToBase>>, {data: IncidentBaseEditSyncBody}> = (props) => {
          const {data} = props ?? {};

          return  syncIncidentUpdatesToBase(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type SyncIncidentUpdatesToBaseMutationResult = NonNullable<Awaited<ReturnType<typeof syncIncidentUpdatesToBase>>>
    export type SyncIncidentUpdatesToBaseMutationBody = IncidentBaseEditSyncBody
    export type SyncIncidentUpdatesToBaseMutationError = void

    /**
 * @summary Synchronize pending incident updates to Base Workflow
 */
export const useSyncIncidentUpdatesToBase = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof syncIncidentUpdatesToBase>>, TError,{data: IncidentBaseEditSyncBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof syncIncidentUpdatesToBase>>,
        TError,
        {data: IncidentBaseEditSyncBody},
        TContext
      > => {

      const mutationOptions = getSyncIncidentUpdatesToBaseMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Synchronize all pending incidents to Base Workflow
 */
export const syncAllIncidentsToBase = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentBaseSyncAllResponse>(
      {url: `/api/v1/incidents/sync-to-base-all`, method: 'POST', signal
    },
      );
    }
  


export const getSyncAllIncidentsToBaseMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof syncAllIncidentsToBase>>, TError,void, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof syncAllIncidentsToBase>>, TError,void, TContext> => {

const mutationKey = ['syncAllIncidentsToBase'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof syncAllIncidentsToBase>>, void> = () => {
          

          return  syncAllIncidentsToBase()
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type SyncAllIncidentsToBaseMutationResult = NonNullable<Awaited<ReturnType<typeof syncAllIncidentsToBase>>>
    
    export type SyncAllIncidentsToBaseMutationError = void

    /**
 * @summary Synchronize all pending incidents to Base Workflow
 */
export const useSyncAllIncidentsToBase = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof syncAllIncidentsToBase>>, TError,void, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof syncAllIncidentsToBase>>,
        TError,
        void,
        TContext
      > => {

      const mutationOptions = getSyncAllIncidentsToBaseMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Import new Base Workflow jobs as incidents
 */
export const syncIncidentsFromBase = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentBaseSyncResponse>(
      {url: `/api/v1/incidents/sync-from-base`, method: 'POST', signal
    },
      );
    }
  


export const getSyncIncidentsFromBaseMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof syncIncidentsFromBase>>, TError,void, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof syncIncidentsFromBase>>, TError,void, TContext> => {

const mutationKey = ['syncIncidentsFromBase'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof syncIncidentsFromBase>>, void> = () => {
          

          return  syncIncidentsFromBase()
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type SyncIncidentsFromBaseMutationResult = NonNullable<Awaited<ReturnType<typeof syncIncidentsFromBase>>>
    
    export type SyncIncidentsFromBaseMutationError = void

    /**
 * @summary Import new Base Workflow jobs as incidents
 */
export const useSyncIncidentsFromBase = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof syncIncidentsFromBase>>, TError,void, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof syncIncidentsFromBase>>,
        TError,
        void,
        TContext
      > => {

      const mutationOptions = getSyncIncidentsFromBaseMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get all incidents
 */
export const getIncidents = (
    params?: GetIncidentsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentListResponse>(
      {url: `/api/v1/incidents`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetIncidentsQueryKey = (params?: GetIncidentsParams,) => {
    return [
    `/api/v1/incidents`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetIncidentsQueryOptions = <TData = Awaited<ReturnType<typeof getIncidents>>, TError = void>(params?: GetIncidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidents>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetIncidentsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getIncidents>>> = ({ signal }) => getIncidents(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getIncidents>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetIncidentsQueryResult = NonNullable<Awaited<ReturnType<typeof getIncidents>>>
export type GetIncidentsQueryError = void


export function useGetIncidents<TData = Awaited<ReturnType<typeof getIncidents>>, TError = void>(
 params: undefined |  GetIncidentsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidents>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidents>>,
          TError,
          Awaited<ReturnType<typeof getIncidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidents<TData = Awaited<ReturnType<typeof getIncidents>>, TError = void>(
 params?: GetIncidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidents>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidents>>,
          TError,
          Awaited<ReturnType<typeof getIncidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidents<TData = Awaited<ReturnType<typeof getIncidents>>, TError = void>(
 params?: GetIncidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidents>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all incidents
 */

export function useGetIncidents<TData = Awaited<ReturnType<typeof getIncidents>>, TError = void>(
 params?: GetIncidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidents>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetIncidentsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create incident
 */
export const createIncident = (
    incidentCreateBody: IncidentCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentCreateBody, signal
    },
      );
    }
  


export const getCreateIncidentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createIncident>>, TError,{data: IncidentCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createIncident>>, TError,{data: IncidentCreateBody}, TContext> => {

const mutationKey = ['createIncident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createIncident>>, {data: IncidentCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createIncident(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateIncidentMutationResult = NonNullable<Awaited<ReturnType<typeof createIncident>>>
    export type CreateIncidentMutationBody = IncidentCreateBody
    export type CreateIncidentMutationError = void

    /**
 * @summary Create incident
 */
export const useCreateIncident = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createIncident>>, TError,{data: IncidentCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createIncident>>,
        TError,
        {data: IncidentCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateIncidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get incident by ID
 */
export const getIncidentById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetIncidentByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/incidents/${id}`
    ] as const;
    }

    
export const getGetIncidentByIdQueryOptions = <TData = Awaited<ReturnType<typeof getIncidentById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetIncidentByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getIncidentById>>> = ({ signal }) => getIncidentById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getIncidentById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetIncidentByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getIncidentById>>>
export type GetIncidentByIdQueryError = void


export function useGetIncidentById<TData = Awaited<ReturnType<typeof getIncidentById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentById>>,
          TError,
          Awaited<ReturnType<typeof getIncidentById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentById<TData = Awaited<ReturnType<typeof getIncidentById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentById>>,
          TError,
          Awaited<ReturnType<typeof getIncidentById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentById<TData = Awaited<ReturnType<typeof getIncidentById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get incident by ID
 */

export function useGetIncidentById<TData = Awaited<ReturnType<typeof getIncidentById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetIncidentByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update incident
 */
export const updateIncident = (
    id: string,
    incidentUpdateBody: IncidentUpdateBody,
 ) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: incidentUpdateBody
    },
      );
    }
  


export const getUpdateIncidentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateIncident>>, TError,{id: string;data: IncidentUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateIncident>>, TError,{id: string;data: IncidentUpdateBody}, TContext> => {

const mutationKey = ['updateIncident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateIncident>>, {id: string;data: IncidentUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateIncident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateIncidentMutationResult = NonNullable<Awaited<ReturnType<typeof updateIncident>>>
    export type UpdateIncidentMutationBody = IncidentUpdateBody
    export type UpdateIncidentMutationError = void

    /**
 * @summary Update incident
 */
export const useUpdateIncident = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateIncident>>, TError,{id: string;data: IncidentUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateIncident>>,
        TError,
        {id: string;data: IncidentUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateIncidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete incident
 */
export const deleteIncident = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteIncident200>(
      {url: `/api/v1/incidents/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteIncidentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteIncident>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteIncident>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteIncident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteIncident>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteIncident(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteIncidentMutationResult = NonNullable<Awaited<ReturnType<typeof deleteIncident>>>
    
    export type DeleteIncidentMutationError = void

    /**
 * @summary Delete incident
 */
export const useDeleteIncident = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteIncident>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteIncident>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteIncidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    