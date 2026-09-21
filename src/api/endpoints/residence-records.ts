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
  GetResidenceExpirationAlertsParams,
  ResidenceExpirationAlertsResponse,
  ResidenceRecordDashboardResponse,
  ResidenceRecordDetailResponse,
  ResidenceRecordNoteBody,
  ResidenceRecordReopenBody,
  ResidenceRecordResponse,
  ResidenceRecordStatusBody,
  ResidenceRecordSubmitBody,
  ResidenceRecordUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Lists active residents who still have an active stay and whose temporary residence expires within 30 days. Results are split into non-overlapping 0-7, 8-15, and 16-30 day groups. Use alert_before_days=7, 15, or 30 to return one group.
 * @summary Get temporary-residence expiration alerts
 */
export const getResidenceExpirationAlerts = (
    params?: GetResidenceExpirationAlertsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidenceExpirationAlertsResponse>(
      {url: `/api/v1/residence-records/expiration-alerts`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetResidenceExpirationAlertsQueryKey = (params?: GetResidenceExpirationAlertsParams,) => {
    return [
    `/api/v1/residence-records/expiration-alerts`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetResidenceExpirationAlertsQueryOptions = <TData = Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError = void>(params?: GetResidenceExpirationAlertsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidenceExpirationAlertsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidenceExpirationAlerts>>> = ({ signal }) => getResidenceExpirationAlerts(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidenceExpirationAlertsQueryResult = NonNullable<Awaited<ReturnType<typeof getResidenceExpirationAlerts>>>
export type GetResidenceExpirationAlertsQueryError = void


export function useGetResidenceExpirationAlerts<TData = Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError = void>(
 params: undefined |  GetResidenceExpirationAlertsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceExpirationAlerts>>,
          TError,
          Awaited<ReturnType<typeof getResidenceExpirationAlerts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceExpirationAlerts<TData = Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError = void>(
 params?: GetResidenceExpirationAlertsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceExpirationAlerts>>,
          TError,
          Awaited<ReturnType<typeof getResidenceExpirationAlerts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceExpirationAlerts<TData = Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError = void>(
 params?: GetResidenceExpirationAlertsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get temporary-residence expiration alerts
 */

export function useGetResidenceExpirationAlerts<TData = Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError = void>(
 params?: GetResidenceExpirationAlertsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceExpirationAlerts>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidenceExpirationAlertsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update temporary-residence status
 */
export const updateResidenceRecordStatus = (
    id: string,
    residenceRecordStatusBody: ResidenceRecordStatusBody,
 ) => {
      
      
      return mainInstance<ResidenceRecordDetailResponse>(
      {url: `/api/v1/residence-records/${id}/status`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: residenceRecordStatusBody
    },
      );
    }
  


export const getUpdateResidenceRecordStatusMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecordStatus>>, TError,{id: string;data: ResidenceRecordStatusBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecordStatus>>, TError,{id: string;data: ResidenceRecordStatusBody}, TContext> => {

const mutationKey = ['updateResidenceRecordStatus'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateResidenceRecordStatus>>, {id: string;data: ResidenceRecordStatusBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateResidenceRecordStatus(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateResidenceRecordStatusMutationResult = NonNullable<Awaited<ReturnType<typeof updateResidenceRecordStatus>>>
    export type UpdateResidenceRecordStatusMutationBody = ResidenceRecordStatusBody
    export type UpdateResidenceRecordStatusMutationError = void

    /**
 * @summary Update temporary-residence status
 */
export const useUpdateResidenceRecordStatus = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecordStatus>>, TError,{id: string;data: ResidenceRecordStatusBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateResidenceRecordStatus>>,
        TError,
        {id: string;data: ResidenceRecordStatusBody},
        TContext
      > => {

      const mutationOptions = getUpdateResidenceRecordStatusMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get temporary-residence details
 */
export const getResidenceRecordDetail = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidenceRecordDetailResponse>(
      {url: `/api/v1/residence-records/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetResidenceRecordDetailQueryKey = (id?: string,) => {
    return [
    `/api/v1/residence-records/${id}`
    ] as const;
    }

    
export const getGetResidenceRecordDetailQueryOptions = <TData = Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidenceRecordDetailQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidenceRecordDetail>>> = ({ signal }) => getResidenceRecordDetail(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidenceRecordDetailQueryResult = NonNullable<Awaited<ReturnType<typeof getResidenceRecordDetail>>>
export type GetResidenceRecordDetailQueryError = void


export function useGetResidenceRecordDetail<TData = Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceRecordDetail>>,
          TError,
          Awaited<ReturnType<typeof getResidenceRecordDetail>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceRecordDetail<TData = Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceRecordDetail>>,
          TError,
          Awaited<ReturnType<typeof getResidenceRecordDetail>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceRecordDetail<TData = Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get temporary-residence details
 */

export function useGetResidenceRecordDetail<TData = Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDetail>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidenceRecordDetailQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update temporary-residence details
 */
export const updateResidenceRecordDetails = (
    id: string,
    residenceRecordUpdateBody: ResidenceRecordUpdateBody,
 ) => {
      
      
      return mainInstance<ResidenceRecordDetailResponse>(
      {url: `/api/v1/residence-records/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: residenceRecordUpdateBody
    },
      );
    }
  


export const getUpdateResidenceRecordDetailsMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecordDetails>>, TError,{id: string;data: ResidenceRecordUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecordDetails>>, TError,{id: string;data: ResidenceRecordUpdateBody}, TContext> => {

const mutationKey = ['updateResidenceRecordDetails'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateResidenceRecordDetails>>, {id: string;data: ResidenceRecordUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateResidenceRecordDetails(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateResidenceRecordDetailsMutationResult = NonNullable<Awaited<ReturnType<typeof updateResidenceRecordDetails>>>
    export type UpdateResidenceRecordDetailsMutationBody = ResidenceRecordUpdateBody
    export type UpdateResidenceRecordDetailsMutationError = void

    /**
 * @summary Update temporary-residence details
 */
export const useUpdateResidenceRecordDetails = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecordDetails>>, TError,{id: string;data: ResidenceRecordUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateResidenceRecordDetails>>,
        TError,
        {id: string;data: ResidenceRecordUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateResidenceRecordDetailsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Keeps the record and status, clears its five editable fields, and removes all file links.
 * @summary Clear temporary-residence details
 */
export const clearResidenceRecordDetails = (
    id: string,
 ) => {
      
      
      return mainInstance<ResidenceRecordDetailResponse>(
      {url: `/api/v1/residence-records/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getClearResidenceRecordDetailsMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof clearResidenceRecordDetails>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof clearResidenceRecordDetails>>, TError,{id: string}, TContext> => {

const mutationKey = ['clearResidenceRecordDetails'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof clearResidenceRecordDetails>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  clearResidenceRecordDetails(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ClearResidenceRecordDetailsMutationResult = NonNullable<Awaited<ReturnType<typeof clearResidenceRecordDetails>>>
    
    export type ClearResidenceRecordDetailsMutationError = void

    /**
 * @summary Clear temporary-residence details
 */
export const useClearResidenceRecordDetails = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof clearResidenceRecordDetails>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof clearResidenceRecordDetails>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getClearResidenceRecordDetailsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Returns total residents and chart-ready residence-status counts. Residents without a residence record are counted as not_registered; when a resident becomes inactive, a registered residence record is synchronized to pending_deletion.
 * @summary Get residence-record status dashboard
 */
export const getResidenceRecordDashboard = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidenceRecordDashboardResponse>(
      {url: `/api/v1/residence-records/dashboard`, method: 'GET', signal
    },
      );
    }
  



export const getGetResidenceRecordDashboardQueryKey = () => {
    return [
    `/api/v1/residence-records/dashboard`
    ] as const;
    }

    
export const getGetResidenceRecordDashboardQueryOptions = <TData = Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError = void>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidenceRecordDashboardQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidenceRecordDashboard>>> = ({ signal }) => getResidenceRecordDashboard(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidenceRecordDashboardQueryResult = NonNullable<Awaited<ReturnType<typeof getResidenceRecordDashboard>>>
export type GetResidenceRecordDashboardQueryError = void


export function useGetResidenceRecordDashboard<TData = Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError = void>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceRecordDashboard>>,
          TError,
          Awaited<ReturnType<typeof getResidenceRecordDashboard>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceRecordDashboard<TData = Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError = void>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceRecordDashboard>>,
          TError,
          Awaited<ReturnType<typeof getResidenceRecordDashboard>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceRecordDashboard<TData = Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError = void>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get residence-record status dashboard
 */

export function useGetResidenceRecordDashboard<TData = Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError = void>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordDashboard>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidenceRecordDashboardQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Changes a completed or expired status to in_progress. Existing dates and file links are retained until resubmission.
 * @summary Reopen a completed residence record
 */
export const reopenResidenceRecord = (
    id: string,
    residenceRecordReopenBody: ResidenceRecordReopenBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidenceRecordResponse>(
      {url: `/api/v1/residence-records/${id}/reopen`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residenceRecordReopenBody, signal
    },
      );
    }
  


export const getReopenResidenceRecordMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reopenResidenceRecord>>, TError,{id: string;data: ResidenceRecordReopenBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof reopenResidenceRecord>>, TError,{id: string;data: ResidenceRecordReopenBody}, TContext> => {

const mutationKey = ['reopenResidenceRecord'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reopenResidenceRecord>>, {id: string;data: ResidenceRecordReopenBody}> = (props) => {
          const {id,data} = props ?? {};

          return  reopenResidenceRecord(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReopenResidenceRecordMutationResult = NonNullable<Awaited<ReturnType<typeof reopenResidenceRecord>>>
    export type ReopenResidenceRecordMutationBody = ResidenceRecordReopenBody
    export type ReopenResidenceRecordMutationError = void

    /**
 * @summary Reopen a completed residence record
 */
export const useReopenResidenceRecord = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reopenResidenceRecord>>, TError,{id: string;data: ResidenceRecordReopenBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reopenResidenceRecord>>,
        TError,
        {id: string;data: ResidenceRecordReopenBody},
        TContext
      > => {

      const mutationOptions = getReopenResidenceRecordMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * The path ID is a resident ID. Creates the resident's residence record directly in in_progress status.
 * @summary Create and start processing a residence record
 */
export const startResidenceRecordProcessing = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidenceRecordResponse>(
      {url: `/api/v1/residence-records/${id}/start-processing`, method: 'POST', signal
    },
      );
    }
  


export const getStartResidenceRecordProcessingMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof startResidenceRecordProcessing>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof startResidenceRecordProcessing>>, TError,{id: string}, TContext> => {

const mutationKey = ['startResidenceRecordProcessing'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof startResidenceRecordProcessing>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  startResidenceRecordProcessing(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type StartResidenceRecordProcessingMutationResult = NonNullable<Awaited<ReturnType<typeof startResidenceRecordProcessing>>>
    
    export type StartResidenceRecordProcessingMutationError = void

    /**
 * @summary Create and start processing a residence record
 */
export const useStartResidenceRecordProcessing = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof startResidenceRecordProcessing>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof startResidenceRecordProcessing>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getStartResidenceRecordProcessingMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Update the admin processing note
 */
export const updateResidenceRecordNote = (
    id: string,
    residenceRecordNoteBody: ResidenceRecordNoteBody,
 ) => {
      
      
      return mainInstance<ResidenceRecordResponse>(
      {url: `/api/v1/residence-records/${id}/note`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: residenceRecordNoteBody
    },
      );
    }
  


export const getUpdateResidenceRecordNoteMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecordNote>>, TError,{id: string;data: ResidenceRecordNoteBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecordNote>>, TError,{id: string;data: ResidenceRecordNoteBody}, TContext> => {

const mutationKey = ['updateResidenceRecordNote'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateResidenceRecordNote>>, {id: string;data: ResidenceRecordNoteBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateResidenceRecordNote(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateResidenceRecordNoteMutationResult = NonNullable<Awaited<ReturnType<typeof updateResidenceRecordNote>>>
    export type UpdateResidenceRecordNoteMutationBody = ResidenceRecordNoteBody
    export type UpdateResidenceRecordNoteMutationError = void

    /**
 * @summary Update the admin processing note
 */
export const useUpdateResidenceRecordNote = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecordNote>>, TError,{id: string;data: ResidenceRecordNoteBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateResidenceRecordNote>>,
        TError,
        {id: string;data: ResidenceRecordNoteBody},
        TContext
      > => {

      const mutationOptions = getUpdateResidenceRecordNoteMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Submit and complete a residence record
 */
export const submitResidenceRecord = (
    id: string,
    residenceRecordSubmitBody: ResidenceRecordSubmitBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidenceRecordDetailResponse>(
      {url: `/api/v1/residence-records/${id}/submit`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residenceRecordSubmitBody, signal
    },
      );
    }
  


export const getSubmitResidenceRecordMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitResidenceRecord>>, TError,{id: string;data: ResidenceRecordSubmitBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof submitResidenceRecord>>, TError,{id: string;data: ResidenceRecordSubmitBody}, TContext> => {

const mutationKey = ['submitResidenceRecord'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof submitResidenceRecord>>, {id: string;data: ResidenceRecordSubmitBody}> = (props) => {
          const {id,data} = props ?? {};

          return  submitResidenceRecord(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type SubmitResidenceRecordMutationResult = NonNullable<Awaited<ReturnType<typeof submitResidenceRecord>>>
    export type SubmitResidenceRecordMutationBody = ResidenceRecordSubmitBody
    export type SubmitResidenceRecordMutationError = void

    /**
 * @summary Submit and complete a residence record
 */
export const useSubmitResidenceRecord = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof submitResidenceRecord>>, TError,{id: string;data: ResidenceRecordSubmitBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof submitResidenceRecord>>,
        TError,
        {id: string;data: ResidenceRecordSubmitBody},
        TContext
      > => {

      const mutationOptions = getSubmitResidenceRecordMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    