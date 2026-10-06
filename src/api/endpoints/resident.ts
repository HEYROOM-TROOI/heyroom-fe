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
  GetResidentStaysParams,
  GetResidentsParams,
  GetTenantInvitationsParams,
  ResidentCreateBody,
  ResidentDeleteResponse,
  ResidentDocumentCreateBody,
  ResidentDocumentResponse,
  ResidentDocumentsResponse,
  ResidentListResponse,
  ResidentResponse,
  ResidentStayCreateBody,
  ResidentStayResponse,
  ResidentStaysResponse,
  ResidentUpdateBody,
  TenantInvitationAcceptBody,
  TenantInvitationAcceptResponse,
  TenantInvitationIssueBody,
  TenantInvitationListResponse,
  TenantInvitationResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List scoped residents
 */
export const getResidents = (
    params?: GetResidentsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentListResponse>(
      {url: `/api/v1/residents`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetResidentsQueryKey = (params?: GetResidentsParams,) => {
    return [
    `/api/v1/residents`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetResidentsQueryOptions = <TData = Awaited<ReturnType<typeof getResidents>>, TError = ErrorResponse>(params?: GetResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidentsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidents>>> = ({ signal }) => getResidents(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidentsQueryResult = NonNullable<Awaited<ReturnType<typeof getResidents>>>
export type GetResidentsQueryError = ErrorResponse


export function useGetResidents<TData = Awaited<ReturnType<typeof getResidents>>, TError = ErrorResponse>(
 params: undefined |  GetResidentsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidents>>,
          TError,
          Awaited<ReturnType<typeof getResidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidents<TData = Awaited<ReturnType<typeof getResidents>>, TError = ErrorResponse>(
 params?: GetResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidents>>,
          TError,
          Awaited<ReturnType<typeof getResidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidents<TData = Awaited<ReturnType<typeof getResidents>>, TError = ErrorResponse>(
 params?: GetResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List scoped residents
 */

export function useGetResidents<TData = Awaited<ReturnType<typeof getResidents>>, TError = ErrorResponse>(
 params?: GetResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidentsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create a resident and property membership
 */
export const createResident = (
    residentCreateBody: ResidentCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentResponse>(
      {url: `/api/v1/residents`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residentCreateBody, signal
    },
      );
    }
  


export const getCreateResidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResident>>, TError,{data: ResidentCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createResident>>, TError,{data: ResidentCreateBody}, TContext> => {

const mutationKey = ['createResident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createResident>>, {data: ResidentCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createResident(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateResidentMutationResult = NonNullable<Awaited<ReturnType<typeof createResident>>>
    export type CreateResidentMutationBody = ResidentCreateBody
    export type CreateResidentMutationError = ErrorResponse

    /**
 * @summary Create a resident and property membership
 */
export const useCreateResident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResident>>, TError,{data: ResidentCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createResident>>,
        TError,
        {data: ResidentCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateResidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get a scoped resident
 */
export const getResidentById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentResponse>(
      {url: `/api/v1/residents/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetResidentByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/residents/${id}`
    ] as const;
    }

    
export const getGetResidentByIdQueryOptions = <TData = Awaited<ReturnType<typeof getResidentById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidentByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidentById>>> = ({ signal }) => getResidentById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidentByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getResidentById>>>
export type GetResidentByIdQueryError = ErrorResponse


export function useGetResidentById<TData = Awaited<ReturnType<typeof getResidentById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentById>>,
          TError,
          Awaited<ReturnType<typeof getResidentById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentById<TData = Awaited<ReturnType<typeof getResidentById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentById>>,
          TError,
          Awaited<ReturnType<typeof getResidentById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentById<TData = Awaited<ReturnType<typeof getResidentById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get a scoped resident
 */

export function useGetResidentById<TData = Awaited<ReturnType<typeof getResidentById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidentByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update resident
 */
export const updateResident = (
    id: string,
    residentUpdateBody: ResidentUpdateBody,
 ) => {
      
      
      return mainInstance<ResidentResponse>(
      {url: `/api/v1/residents/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: residentUpdateBody
    },
      );
    }
  


export const getUpdateResidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResident>>, TError,{id: string;data: ResidentUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateResident>>, TError,{id: string;data: ResidentUpdateBody}, TContext> => {

const mutationKey = ['updateResident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateResident>>, {id: string;data: ResidentUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateResident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateResidentMutationResult = NonNullable<Awaited<ReturnType<typeof updateResident>>>
    export type UpdateResidentMutationBody = ResidentUpdateBody
    export type UpdateResidentMutationError = ErrorResponse

    /**
 * @summary Update resident
 */
export const useUpdateResident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResident>>, TError,{id: string;data: ResidentUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateResident>>,
        TError,
        {id: string;data: ResidentUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateResidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Replace resident
 */
export const replaceResident = (
    id: string,
    residentUpdateBody: ResidentUpdateBody,
 ) => {
      
      
      return mainInstance<ResidentResponse>(
      {url: `/api/v1/residents/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: residentUpdateBody
    },
      );
    }
  


export const getReplaceResidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceResident>>, TError,{id: string;data: ResidentUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof replaceResident>>, TError,{id: string;data: ResidentUpdateBody}, TContext> => {

const mutationKey = ['replaceResident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof replaceResident>>, {id: string;data: ResidentUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  replaceResident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReplaceResidentMutationResult = NonNullable<Awaited<ReturnType<typeof replaceResident>>>
    export type ReplaceResidentMutationBody = ResidentUpdateBody
    export type ReplaceResidentMutationError = ErrorResponse

    /**
 * @summary Replace resident
 */
export const useReplaceResident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceResident>>, TError,{id: string;data: ResidentUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof replaceResident>>,
        TError,
        {id: string;data: ResidentUpdateBody},
        TContext
      > => {

      const mutationOptions = getReplaceResidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Soft delete resident
 */
export const deleteResident = (
    id: string,
 ) => {
      
      
      return mainInstance<ResidentDeleteResponse>(
      {url: `/api/v1/residents/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteResidentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteResident>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteResident>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteResident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteResident>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteResident(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteResidentMutationResult = NonNullable<Awaited<ReturnType<typeof deleteResident>>>
    
    export type DeleteResidentMutationError = ErrorResponse

    /**
 * @summary Soft delete resident
 */
export const useDeleteResident = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteResident>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteResident>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteResidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary List resident stays
 */
export const getResidentStays = (
    residentId: string,
    params?: GetResidentStaysParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentStaysResponse>(
      {url: `/api/v1/residents/${residentId}/stays`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetResidentStaysQueryKey = (residentId?: string,
    params?: GetResidentStaysParams,) => {
    return [
    `/api/v1/residents/${residentId}/stays`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetResidentStaysQueryOptions = <TData = Awaited<ReturnType<typeof getResidentStays>>, TError = ErrorResponse>(residentId: string,
    params?: GetResidentStaysParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentStays>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidentStaysQueryKey(residentId,params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidentStays>>> = ({ signal }) => getResidentStays(residentId,params, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(residentId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidentStays>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidentStaysQueryResult = NonNullable<Awaited<ReturnType<typeof getResidentStays>>>
export type GetResidentStaysQueryError = ErrorResponse


export function useGetResidentStays<TData = Awaited<ReturnType<typeof getResidentStays>>, TError = ErrorResponse>(
 residentId: string,
    params: undefined |  GetResidentStaysParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentStays>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentStays>>,
          TError,
          Awaited<ReturnType<typeof getResidentStays>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentStays<TData = Awaited<ReturnType<typeof getResidentStays>>, TError = ErrorResponse>(
 residentId: string,
    params?: GetResidentStaysParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentStays>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentStays>>,
          TError,
          Awaited<ReturnType<typeof getResidentStays>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentStays<TData = Awaited<ReturnType<typeof getResidentStays>>, TError = ErrorResponse>(
 residentId: string,
    params?: GetResidentStaysParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentStays>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List resident stays
 */

export function useGetResidentStays<TData = Awaited<ReturnType<typeof getResidentStays>>, TError = ErrorResponse>(
 residentId: string,
    params?: GetResidentStaysParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentStays>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidentStaysQueryOptions(residentId,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Assign a resident to a room or bed
 */
export const createResidentStay = (
    residentId: string,
    residentStayCreateBody: ResidentStayCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentStayResponse>(
      {url: `/api/v1/residents/${residentId}/stays`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residentStayCreateBody, signal
    },
      );
    }
  


export const getCreateResidentStayMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResidentStay>>, TError,{residentId: string;data: ResidentStayCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createResidentStay>>, TError,{residentId: string;data: ResidentStayCreateBody}, TContext> => {

const mutationKey = ['createResidentStay'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createResidentStay>>, {residentId: string;data: ResidentStayCreateBody}> = (props) => {
          const {residentId,data} = props ?? {};

          return  createResidentStay(residentId,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateResidentStayMutationResult = NonNullable<Awaited<ReturnType<typeof createResidentStay>>>
    export type CreateResidentStayMutationBody = ResidentStayCreateBody
    export type CreateResidentStayMutationError = ErrorResponse

    /**
 * @summary Assign a resident to a room or bed
 */
export const useCreateResidentStay = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResidentStay>>, TError,{residentId: string;data: ResidentStayCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createResidentStay>>,
        TError,
        {residentId: string;data: ResidentStayCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateResidentStayMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary List resident document metadata
 */
export const getResidentDocuments = (
    residentId: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentDocumentsResponse>(
      {url: `/api/v1/residents/${residentId}/documents`, method: 'GET', signal
    },
      );
    }
  



export const getGetResidentDocumentsQueryKey = (residentId?: string,) => {
    return [
    `/api/v1/residents/${residentId}/documents`
    ] as const;
    }

    
export const getGetResidentDocumentsQueryOptions = <TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = ErrorResponse>(residentId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidentDocumentsQueryKey(residentId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidentDocuments>>> = ({ signal }) => getResidentDocuments(residentId, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(residentId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidentDocumentsQueryResult = NonNullable<Awaited<ReturnType<typeof getResidentDocuments>>>
export type GetResidentDocumentsQueryError = ErrorResponse


export function useGetResidentDocuments<TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = ErrorResponse>(
 residentId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentDocuments>>,
          TError,
          Awaited<ReturnType<typeof getResidentDocuments>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentDocuments<TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = ErrorResponse>(
 residentId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentDocuments>>,
          TError,
          Awaited<ReturnType<typeof getResidentDocuments>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentDocuments<TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = ErrorResponse>(
 residentId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List resident document metadata
 */

export function useGetResidentDocuments<TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = ErrorResponse>(
 residentId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidentDocumentsQueryOptions(residentId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Link a scanned file to a resident
 */
export const createResidentDocument = (
    residentId: string,
    residentDocumentCreateBody: ResidentDocumentCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentDocumentResponse>(
      {url: `/api/v1/residents/${residentId}/documents`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residentDocumentCreateBody, signal
    },
      );
    }
  


export const getCreateResidentDocumentMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResidentDocument>>, TError,{residentId: string;data: ResidentDocumentCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createResidentDocument>>, TError,{residentId: string;data: ResidentDocumentCreateBody}, TContext> => {

const mutationKey = ['createResidentDocument'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createResidentDocument>>, {residentId: string;data: ResidentDocumentCreateBody}> = (props) => {
          const {residentId,data} = props ?? {};

          return  createResidentDocument(residentId,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateResidentDocumentMutationResult = NonNullable<Awaited<ReturnType<typeof createResidentDocument>>>
    export type CreateResidentDocumentMutationBody = ResidentDocumentCreateBody
    export type CreateResidentDocumentMutationError = ErrorResponse

    /**
 * @summary Link a scanned file to a resident
 */
export const useCreateResidentDocument = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResidentDocument>>, TError,{residentId: string;data: ResidentDocumentCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createResidentDocument>>,
        TError,
        {residentId: string;data: ResidentDocumentCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateResidentDocumentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary List invitations for an owned resident/property
 */
export const getTenantInvitations = (
    residentId: string,
    params: GetTenantInvitationsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<TenantInvitationListResponse>(
      {url: `/api/v1/residents/${residentId}/invitations`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetTenantInvitationsQueryKey = (residentId?: string,
    params?: GetTenantInvitationsParams,) => {
    return [
    `/api/v1/residents/${residentId}/invitations`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetTenantInvitationsQueryOptions = <TData = Awaited<ReturnType<typeof getTenantInvitations>>, TError = ErrorResponse>(residentId: string,
    params: GetTenantInvitationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantInvitations>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetTenantInvitationsQueryKey(residentId,params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getTenantInvitations>>> = ({ signal }) => getTenantInvitations(residentId,params, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(residentId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getTenantInvitations>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetTenantInvitationsQueryResult = NonNullable<Awaited<ReturnType<typeof getTenantInvitations>>>
export type GetTenantInvitationsQueryError = ErrorResponse


export function useGetTenantInvitations<TData = Awaited<ReturnType<typeof getTenantInvitations>>, TError = ErrorResponse>(
 residentId: string,
    params: GetTenantInvitationsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantInvitations>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTenantInvitations>>,
          TError,
          Awaited<ReturnType<typeof getTenantInvitations>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetTenantInvitations<TData = Awaited<ReturnType<typeof getTenantInvitations>>, TError = ErrorResponse>(
 residentId: string,
    params: GetTenantInvitationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantInvitations>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTenantInvitations>>,
          TError,
          Awaited<ReturnType<typeof getTenantInvitations>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetTenantInvitations<TData = Awaited<ReturnType<typeof getTenantInvitations>>, TError = ErrorResponse>(
 residentId: string,
    params: GetTenantInvitationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantInvitations>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List invitations for an owned resident/property
 */

export function useGetTenantInvitations<TData = Awaited<ReturnType<typeof getTenantInvitations>>, TError = ErrorResponse>(
 residentId: string,
    params: GetTenantInvitationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTenantInvitations>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetTenantInvitationsQueryOptions(residentId,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Invite a tenant to complete a whole-room resident profile
 */
export const issueTenantInvitation = (
    residentId: string,
    tenantInvitationIssueBody: TenantInvitationIssueBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<TenantInvitationResponse>(
      {url: `/api/v1/residents/${residentId}/invitations`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: tenantInvitationIssueBody, signal
    },
      );
    }
  


export const getIssueTenantInvitationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof issueTenantInvitation>>, TError,{residentId: string;data: TenantInvitationIssueBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof issueTenantInvitation>>, TError,{residentId: string;data: TenantInvitationIssueBody}, TContext> => {

const mutationKey = ['issueTenantInvitation'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof issueTenantInvitation>>, {residentId: string;data: TenantInvitationIssueBody}> = (props) => {
          const {residentId,data} = props ?? {};

          return  issueTenantInvitation(residentId,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type IssueTenantInvitationMutationResult = NonNullable<Awaited<ReturnType<typeof issueTenantInvitation>>>
    export type IssueTenantInvitationMutationBody = TenantInvitationIssueBody
    export type IssueTenantInvitationMutationError = ErrorResponse

    /**
 * @summary Invite a tenant to complete a whole-room resident profile
 */
export const useIssueTenantInvitation = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof issueTenantInvitation>>, TError,{residentId: string;data: TenantInvitationIssueBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof issueTenantInvitation>>,
        TError,
        {residentId: string;data: TenantInvitationIssueBody},
        TContext
      > => {

      const mutationOptions = getIssueTenantInvitationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Accept a one-use invitation with the recipient account
 */
export const acceptTenantInvitation = (
    tenantInvitationAcceptBody: TenantInvitationAcceptBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<TenantInvitationAcceptResponse>(
      {url: `/api/v1/resident-invitations/accept`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: tenantInvitationAcceptBody, signal
    },
      );
    }
  


export const getAcceptTenantInvitationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof acceptTenantInvitation>>, TError,{data: TenantInvitationAcceptBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof acceptTenantInvitation>>, TError,{data: TenantInvitationAcceptBody}, TContext> => {

const mutationKey = ['acceptTenantInvitation'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof acceptTenantInvitation>>, {data: TenantInvitationAcceptBody}> = (props) => {
          const {data} = props ?? {};

          return  acceptTenantInvitation(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type AcceptTenantInvitationMutationResult = NonNullable<Awaited<ReturnType<typeof acceptTenantInvitation>>>
    export type AcceptTenantInvitationMutationBody = TenantInvitationAcceptBody
    export type AcceptTenantInvitationMutationError = ErrorResponse

    /**
 * @summary Accept a one-use invitation with the recipient account
 */
export const useAcceptTenantInvitation = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof acceptTenantInvitation>>, TError,{data: TenantInvitationAcceptBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof acceptTenantInvitation>>,
        TError,
        {data: TenantInvitationAcceptBody},
        TContext
      > => {

      const mutationOptions = getAcceptTenantInvitationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    