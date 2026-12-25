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
  ErrorResponse,
  IncidentAssignBody,
  IncidentCancelBody,
  IncidentCloseBody,
  IncidentCreateBody,
  IncidentDeletedResponse,
  IncidentListResponse,
  IncidentReopenBody,
  IncidentResolveBody,
  IncidentResponse,
  IncidentRoomsResponse,
  IncidentStartBody,
  IncidentTypeCreateBody,
  IncidentTypeListResponse,
  IncidentTypeResponse,
  IncidentTypeUpdateBody,
  ListIncidentRoomsParams,
  ListIncidentTypesParams,
  ListIncidentsParams,
  ListTechniciansParams,
  TechnicianCreateBody,
  TechnicianListResponse,
  TechnicianResponse,
  TechnicianUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Room incidents you reported or manage (admins see none of other people)
 */
export const listIncidents = (
    params?: ListIncidentsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentListResponse>(
      {url: `/api/v1/incidents`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListIncidentsQueryKey = (params?: ListIncidentsParams,) => {
    return [
    `/api/v1/incidents`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListIncidentsQueryOptions = <TData = Awaited<ReturnType<typeof listIncidents>>, TError = ErrorResponse>(params?: ListIncidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidents>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListIncidentsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listIncidents>>> = ({ signal }) => listIncidents(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listIncidents>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListIncidentsQueryResult = NonNullable<Awaited<ReturnType<typeof listIncidents>>>
export type ListIncidentsQueryError = ErrorResponse


export function useListIncidents<TData = Awaited<ReturnType<typeof listIncidents>>, TError = ErrorResponse>(
 params: undefined |  ListIncidentsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidents>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listIncidents>>,
          TError,
          Awaited<ReturnType<typeof listIncidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListIncidents<TData = Awaited<ReturnType<typeof listIncidents>>, TError = ErrorResponse>(
 params?: ListIncidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidents>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listIncidents>>,
          TError,
          Awaited<ReturnType<typeof listIncidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListIncidents<TData = Awaited<ReturnType<typeof listIncidents>>, TError = ErrorResponse>(
 params?: ListIncidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidents>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Room incidents you reported or manage (admins see none of other people)
 */

export function useListIncidents<TData = Awaited<ReturnType<typeof listIncidents>>, TError = ErrorResponse>(
 params?: ListIncidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidents>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListIncidentsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Tenant reports a problem in their room, or the landlord notes one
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
  


export const getCreateIncidentMutationOptions = <TError = ErrorResponse,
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
    export type CreateIncidentMutationError = ErrorResponse

    /**
 * @summary Tenant reports a problem in their room, or the landlord notes one
 */
export const useCreateIncident = <TError = ErrorResponse,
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
 * @summary Rooms you may report for
 */
export const listIncidentRooms = (
    params?: ListIncidentRoomsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentRoomsResponse>(
      {url: `/api/v1/incidents/rooms`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListIncidentRoomsQueryKey = (params?: ListIncidentRoomsParams,) => {
    return [
    `/api/v1/incidents/rooms`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListIncidentRoomsQueryOptions = <TData = Awaited<ReturnType<typeof listIncidentRooms>>, TError = ErrorResponse>(params?: ListIncidentRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentRooms>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListIncidentRoomsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listIncidentRooms>>> = ({ signal }) => listIncidentRooms(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listIncidentRooms>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListIncidentRoomsQueryResult = NonNullable<Awaited<ReturnType<typeof listIncidentRooms>>>
export type ListIncidentRoomsQueryError = ErrorResponse


export function useListIncidentRooms<TData = Awaited<ReturnType<typeof listIncidentRooms>>, TError = ErrorResponse>(
 params: undefined |  ListIncidentRoomsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentRooms>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listIncidentRooms>>,
          TError,
          Awaited<ReturnType<typeof listIncidentRooms>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListIncidentRooms<TData = Awaited<ReturnType<typeof listIncidentRooms>>, TError = ErrorResponse>(
 params?: ListIncidentRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentRooms>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listIncidentRooms>>,
          TError,
          Awaited<ReturnType<typeof listIncidentRooms>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListIncidentRooms<TData = Awaited<ReturnType<typeof listIncidentRooms>>, TError = ErrorResponse>(
 params?: ListIncidentRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentRooms>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Rooms you may report for
 */

export function useListIncidentRooms<TData = Awaited<ReturnType<typeof listIncidentRooms>>, TError = ErrorResponse>(
 params?: ListIncidentRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentRooms>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListIncidentRoomsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Incident with photos and timeline
 */
export const getIncident = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetIncidentQueryKey = (id?: string,) => {
    return [
    `/api/v1/incidents/${id}`
    ] as const;
    }

    
export const getGetIncidentQueryOptions = <TData = Awaited<ReturnType<typeof getIncident>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncident>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetIncidentQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getIncident>>> = ({ signal }) => getIncident(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getIncident>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetIncidentQueryResult = NonNullable<Awaited<ReturnType<typeof getIncident>>>
export type GetIncidentQueryError = ErrorResponse


export function useGetIncident<TData = Awaited<ReturnType<typeof getIncident>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncident>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncident>>,
          TError,
          Awaited<ReturnType<typeof getIncident>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncident<TData = Awaited<ReturnType<typeof getIncident>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncident>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncident>>,
          TError,
          Awaited<ReturnType<typeof getIncident>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncident<TData = Awaited<ReturnType<typeof getIncident>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncident>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Incident with photos and timeline
 */

export function useGetIncident<TData = Awaited<ReturnType<typeof getIncident>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncident>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetIncidentQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Repair contacts the landlord can call for this incident
 */
export const listIncidentTechnicians = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<TechnicianListResponse>(
      {url: `/api/v1/incidents/${id}/technicians`, method: 'GET', signal
    },
      );
    }
  



export const getListIncidentTechniciansQueryKey = (id?: string,) => {
    return [
    `/api/v1/incidents/${id}/technicians`
    ] as const;
    }

    
export const getListIncidentTechniciansQueryOptions = <TData = Awaited<ReturnType<typeof listIncidentTechnicians>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTechnicians>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListIncidentTechniciansQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listIncidentTechnicians>>> = ({ signal }) => listIncidentTechnicians(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listIncidentTechnicians>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListIncidentTechniciansQueryResult = NonNullable<Awaited<ReturnType<typeof listIncidentTechnicians>>>
export type ListIncidentTechniciansQueryError = ErrorResponse


export function useListIncidentTechnicians<TData = Awaited<ReturnType<typeof listIncidentTechnicians>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTechnicians>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listIncidentTechnicians>>,
          TError,
          Awaited<ReturnType<typeof listIncidentTechnicians>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListIncidentTechnicians<TData = Awaited<ReturnType<typeof listIncidentTechnicians>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTechnicians>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listIncidentTechnicians>>,
          TError,
          Awaited<ReturnType<typeof listIncidentTechnicians>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListIncidentTechnicians<TData = Awaited<ReturnType<typeof listIncidentTechnicians>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTechnicians>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Repair contacts the landlord can call for this incident
 */

export function useListIncidentTechnicians<TData = Awaited<ReturnType<typeof listIncidentTechnicians>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTechnicians>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListIncidentTechniciansQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Landlord calls a repairer from their list
 */
export const assignIncident = (
    id: string,
    incidentAssignBody: IncidentAssignBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents/${id}/assign`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentAssignBody, signal
    },
      );
    }
  


export const getAssignIncidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof assignIncident>>, TError,{id: string;data: IncidentAssignBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof assignIncident>>, TError,{id: string;data: IncidentAssignBody}, TContext> => {

const mutationKey = ['assignIncident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof assignIncident>>, {id: string;data: IncidentAssignBody}> = (props) => {
          const {id,data} = props ?? {};

          return  assignIncident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type AssignIncidentMutationResult = NonNullable<Awaited<ReturnType<typeof assignIncident>>>
    export type AssignIncidentMutationBody = IncidentAssignBody
    export type AssignIncidentMutationError = ErrorResponse

    /**
 * @summary Landlord calls a repairer from their list
 */
export const useAssignIncident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof assignIncident>>, TError,{id: string;data: IncidentAssignBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof assignIncident>>,
        TError,
        {id: string;data: IncidentAssignBody},
        TContext
      > => {

      const mutationOptions = getAssignIncidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Landlord handles it themselves
 */
export const startIncident = (
    id: string,
    incidentStartBody: IncidentStartBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents/${id}/start`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentStartBody, signal
    },
      );
    }
  


export const getStartIncidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof startIncident>>, TError,{id: string;data: IncidentStartBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof startIncident>>, TError,{id: string;data: IncidentStartBody}, TContext> => {

const mutationKey = ['startIncident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof startIncident>>, {id: string;data: IncidentStartBody}> = (props) => {
          const {id,data} = props ?? {};

          return  startIncident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type StartIncidentMutationResult = NonNullable<Awaited<ReturnType<typeof startIncident>>>
    export type StartIncidentMutationBody = IncidentStartBody
    export type StartIncidentMutationError = ErrorResponse

    /**
 * @summary Landlord handles it themselves
 */
export const useStartIncident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof startIncident>>, TError,{id: string;data: IncidentStartBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof startIncident>>,
        TError,
        {id: string;data: IncidentStartBody},
        TContext
      > => {

      const mutationOptions = getStartIncidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Landlord finished the repair (note, cost and photos optional)
 */
export const resolveIncident = (
    id: string,
    incidentResolveBody: IncidentResolveBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents/${id}/resolve`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentResolveBody, signal
    },
      );
    }
  


export const getResolveIncidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resolveIncident>>, TError,{id: string;data: IncidentResolveBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof resolveIncident>>, TError,{id: string;data: IncidentResolveBody}, TContext> => {

const mutationKey = ['resolveIncident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof resolveIncident>>, {id: string;data: IncidentResolveBody}> = (props) => {
          const {id,data} = props ?? {};

          return  resolveIncident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ResolveIncidentMutationResult = NonNullable<Awaited<ReturnType<typeof resolveIncident>>>
    export type ResolveIncidentMutationBody = IncidentResolveBody
    export type ResolveIncidentMutationError = ErrorResponse

    /**
 * @summary Landlord finished the repair (note, cost and photos optional)
 */
export const useResolveIncident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof resolveIncident>>, TError,{id: string;data: IncidentResolveBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof resolveIncident>>,
        TError,
        {id: string;data: IncidentResolveBody},
        TContext
      > => {

      const mutationOptions = getResolveIncidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Tenant confirms the repair
 */
export const closeIncident = (
    id: string,
    incidentCloseBody: IncidentCloseBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents/${id}/close`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentCloseBody, signal
    },
      );
    }
  


export const getCloseIncidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof closeIncident>>, TError,{id: string;data: IncidentCloseBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof closeIncident>>, TError,{id: string;data: IncidentCloseBody}, TContext> => {

const mutationKey = ['closeIncident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof closeIncident>>, {id: string;data: IncidentCloseBody}> = (props) => {
          const {id,data} = props ?? {};

          return  closeIncident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CloseIncidentMutationResult = NonNullable<Awaited<ReturnType<typeof closeIncident>>>
    export type CloseIncidentMutationBody = IncidentCloseBody
    export type CloseIncidentMutationError = ErrorResponse

    /**
 * @summary Tenant confirms the repair
 */
export const useCloseIncident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof closeIncident>>, TError,{id: string;data: IncidentCloseBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof closeIncident>>,
        TError,
        {id: string;data: IncidentCloseBody},
        TContext
      > => {

      const mutationOptions = getCloseIncidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Tenant says it is not fixed
 */
export const reopenIncident = (
    id: string,
    incidentReopenBody: IncidentReopenBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents/${id}/reopen`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentReopenBody, signal
    },
      );
    }
  


export const getReopenIncidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reopenIncident>>, TError,{id: string;data: IncidentReopenBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reopenIncident>>, TError,{id: string;data: IncidentReopenBody}, TContext> => {

const mutationKey = ['reopenIncident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reopenIncident>>, {id: string;data: IncidentReopenBody}> = (props) => {
          const {id,data} = props ?? {};

          return  reopenIncident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReopenIncidentMutationResult = NonNullable<Awaited<ReturnType<typeof reopenIncident>>>
    export type ReopenIncidentMutationBody = IncidentReopenBody
    export type ReopenIncidentMutationError = ErrorResponse

    /**
 * @summary Tenant says it is not fixed
 */
export const useReopenIncident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reopenIncident>>, TError,{id: string;data: IncidentReopenBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reopenIncident>>,
        TError,
        {id: string;data: IncidentReopenBody},
        TContext
      > => {

      const mutationOptions = getReopenIncidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Tenant withdraws, or the landlord declines with a reason
 */
export const cancelIncident = (
    id: string,
    incidentCancelBody: IncidentCancelBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentResponse>(
      {url: `/api/v1/incidents/${id}/cancel`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentCancelBody, signal
    },
      );
    }
  


export const getCancelIncidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelIncident>>, TError,{id: string;data: IncidentCancelBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof cancelIncident>>, TError,{id: string;data: IncidentCancelBody}, TContext> => {

const mutationKey = ['cancelIncident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof cancelIncident>>, {id: string;data: IncidentCancelBody}> = (props) => {
          const {id,data} = props ?? {};

          return  cancelIncident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CancelIncidentMutationResult = NonNullable<Awaited<ReturnType<typeof cancelIncident>>>
    export type CancelIncidentMutationBody = IncidentCancelBody
    export type CancelIncidentMutationError = ErrorResponse

    /**
 * @summary Tenant withdraws, or the landlord declines with a reason
 */
export const useCancelIncident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelIncident>>, TError,{id: string;data: IncidentCancelBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof cancelIncident>>,
        TError,
        {id: string;data: IncidentCancelBody},
        TContext
      > => {

      const mutationOptions = getCancelIncidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Shared incident types plus those of your properties
 */
export const listIncidentTypes = (
    params?: ListIncidentTypesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentTypeListResponse>(
      {url: `/api/v1/incident-types`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListIncidentTypesQueryKey = (params?: ListIncidentTypesParams,) => {
    return [
    `/api/v1/incident-types`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListIncidentTypesQueryOptions = <TData = Awaited<ReturnType<typeof listIncidentTypes>>, TError = ErrorResponse>(params?: ListIncidentTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTypes>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListIncidentTypesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listIncidentTypes>>> = ({ signal }) => listIncidentTypes(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listIncidentTypes>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListIncidentTypesQueryResult = NonNullable<Awaited<ReturnType<typeof listIncidentTypes>>>
export type ListIncidentTypesQueryError = ErrorResponse


export function useListIncidentTypes<TData = Awaited<ReturnType<typeof listIncidentTypes>>, TError = ErrorResponse>(
 params: undefined |  ListIncidentTypesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTypes>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listIncidentTypes>>,
          TError,
          Awaited<ReturnType<typeof listIncidentTypes>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListIncidentTypes<TData = Awaited<ReturnType<typeof listIncidentTypes>>, TError = ErrorResponse>(
 params?: ListIncidentTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTypes>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listIncidentTypes>>,
          TError,
          Awaited<ReturnType<typeof listIncidentTypes>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListIncidentTypes<TData = Awaited<ReturnType<typeof listIncidentTypes>>, TError = ErrorResponse>(
 params?: ListIncidentTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTypes>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Shared incident types plus those of your properties
 */

export function useListIncidentTypes<TData = Awaited<ReturnType<typeof listIncidentTypes>>, TError = ErrorResponse>(
 params?: ListIncidentTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listIncidentTypes>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListIncidentTypesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Admin: shared type; landlord: type of one property
 */
export const createIncidentType = (
    incidentTypeCreateBody: IncidentTypeCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentTypeResponse>(
      {url: `/api/v1/incident-types`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentTypeCreateBody, signal
    },
      );
    }
  


export const getCreateIncidentTypeMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createIncidentType>>, TError,{data: IncidentTypeCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createIncidentType>>, TError,{data: IncidentTypeCreateBody}, TContext> => {

const mutationKey = ['createIncidentType'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createIncidentType>>, {data: IncidentTypeCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createIncidentType(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateIncidentTypeMutationResult = NonNullable<Awaited<ReturnType<typeof createIncidentType>>>
    export type CreateIncidentTypeMutationBody = IncidentTypeCreateBody
    export type CreateIncidentTypeMutationError = ErrorResponse

    /**
 * @summary Admin: shared type; landlord: type of one property
 */
export const useCreateIncidentType = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createIncidentType>>, TError,{data: IncidentTypeCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createIncidentType>>,
        TError,
        {data: IncidentTypeCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateIncidentTypeMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Rename or describe a type you manage
 */
export const updateIncidentType = (
    id: string,
    incidentTypeUpdateBody: IncidentTypeUpdateBody,
 ) => {
      
      
      return mainInstance<IncidentTypeResponse>(
      {url: `/api/v1/incident-types/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: incidentTypeUpdateBody
    },
      );
    }
  


export const getUpdateIncidentTypeMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateIncidentType>>, TError,{id: string;data: IncidentTypeUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateIncidentType>>, TError,{id: string;data: IncidentTypeUpdateBody}, TContext> => {

const mutationKey = ['updateIncidentType'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateIncidentType>>, {id: string;data: IncidentTypeUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateIncidentType(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateIncidentTypeMutationResult = NonNullable<Awaited<ReturnType<typeof updateIncidentType>>>
    export type UpdateIncidentTypeMutationBody = IncidentTypeUpdateBody
    export type UpdateIncidentTypeMutationError = ErrorResponse

    /**
 * @summary Rename or describe a type you manage
 */
export const useUpdateIncidentType = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateIncidentType>>, TError,{id: string;data: IncidentTypeUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateIncidentType>>,
        TError,
        {id: string;data: IncidentTypeUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateIncidentTypeMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Hide a type from new reports
 */
export const deleteIncidentType = (
    id: string,
 ) => {
      
      
      return mainInstance<IncidentDeletedResponse>(
      {url: `/api/v1/incident-types/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteIncidentTypeMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteIncidentType>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteIncidentType>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteIncidentType'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteIncidentType>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteIncidentType(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteIncidentTypeMutationResult = NonNullable<Awaited<ReturnType<typeof deleteIncidentType>>>
    
    export type DeleteIncidentTypeMutationError = ErrorResponse

    /**
 * @summary Hide a type from new reports
 */
export const useDeleteIncidentType = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteIncidentType>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteIncidentType>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteIncidentTypeMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Your repair contacts (landlord) or the HeyRoom team (admin) with their open jobs
 */
export const listTechnicians = (
    params?: ListTechniciansParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<TechnicianListResponse>(
      {url: `/api/v1/technicians`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListTechniciansQueryKey = (params?: ListTechniciansParams,) => {
    return [
    `/api/v1/technicians`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListTechniciansQueryOptions = <TData = Awaited<ReturnType<typeof listTechnicians>>, TError = ErrorResponse>(params?: ListTechniciansParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listTechnicians>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListTechniciansQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listTechnicians>>> = ({ signal }) => listTechnicians(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listTechnicians>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListTechniciansQueryResult = NonNullable<Awaited<ReturnType<typeof listTechnicians>>>
export type ListTechniciansQueryError = ErrorResponse


export function useListTechnicians<TData = Awaited<ReturnType<typeof listTechnicians>>, TError = ErrorResponse>(
 params: undefined |  ListTechniciansParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listTechnicians>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listTechnicians>>,
          TError,
          Awaited<ReturnType<typeof listTechnicians>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListTechnicians<TData = Awaited<ReturnType<typeof listTechnicians>>, TError = ErrorResponse>(
 params?: ListTechniciansParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listTechnicians>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listTechnicians>>,
          TError,
          Awaited<ReturnType<typeof listTechnicians>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListTechnicians<TData = Awaited<ReturnType<typeof listTechnicians>>, TError = ErrorResponse>(
 params?: ListTechniciansParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listTechnicians>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Your repair contacts (landlord) or the HeyRoom team (admin) with their open jobs
 */

export function useListTechnicians<TData = Awaited<ReturnType<typeof listTechnicians>>, TError = ErrorResponse>(
 params?: ListTechniciansParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listTechnicians>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListTechniciansQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Add a repair contact
 */
export const createTechnician = (
    technicianCreateBody: TechnicianCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<TechnicianResponse>(
      {url: `/api/v1/technicians`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: technicianCreateBody, signal
    },
      );
    }
  


export const getCreateTechnicianMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createTechnician>>, TError,{data: TechnicianCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createTechnician>>, TError,{data: TechnicianCreateBody}, TContext> => {

const mutationKey = ['createTechnician'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createTechnician>>, {data: TechnicianCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createTechnician(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateTechnicianMutationResult = NonNullable<Awaited<ReturnType<typeof createTechnician>>>
    export type CreateTechnicianMutationBody = TechnicianCreateBody
    export type CreateTechnicianMutationError = ErrorResponse

    /**
 * @summary Add a repair contact
 */
export const useCreateTechnician = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createTechnician>>, TError,{data: TechnicianCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createTechnician>>,
        TError,
        {data: TechnicianCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateTechnicianMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Edit a repair contact
 */
export const updateTechnician = (
    id: string,
    technicianUpdateBody: TechnicianUpdateBody,
 ) => {
      
      
      return mainInstance<TechnicianResponse>(
      {url: `/api/v1/technicians/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: technicianUpdateBody
    },
      );
    }
  


export const getUpdateTechnicianMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateTechnician>>, TError,{id: string;data: TechnicianUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateTechnician>>, TError,{id: string;data: TechnicianUpdateBody}, TContext> => {

const mutationKey = ['updateTechnician'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateTechnician>>, {id: string;data: TechnicianUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateTechnician(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateTechnicianMutationResult = NonNullable<Awaited<ReturnType<typeof updateTechnician>>>
    export type UpdateTechnicianMutationBody = TechnicianUpdateBody
    export type UpdateTechnicianMutationError = ErrorResponse

    /**
 * @summary Edit a repair contact
 */
export const useUpdateTechnician = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateTechnician>>, TError,{id: string;data: TechnicianUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateTechnician>>,
        TError,
        {id: string;data: TechnicianUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateTechnicianMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Remove a repair contact (past jobs keep the name)
 */
export const deleteTechnician = (
    id: string,
 ) => {
      
      
      return mainInstance<IncidentDeletedResponse>(
      {url: `/api/v1/technicians/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteTechnicianMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteTechnician>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteTechnician>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteTechnician'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteTechnician>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteTechnician(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteTechnicianMutationResult = NonNullable<Awaited<ReturnType<typeof deleteTechnician>>>
    
    export type DeleteTechnicianMutationError = ErrorResponse

    /**
 * @summary Remove a repair contact (past jobs keep the name)
 */
export const useDeleteTechnician = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteTechnician>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteTechnician>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteTechnicianMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    