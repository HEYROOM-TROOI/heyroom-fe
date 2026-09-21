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
  DeleteIncidentFile200,
  GetIncidentFilesParams,
  IncidentFileCreateBody,
  IncidentFileListResponse,
  IncidentFileResponse,
  IncidentFileUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all incident files
 */
export const getIncidentFiles = (
    params?: GetIncidentFilesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentFileListResponse>(
      {url: `/api/v1/incident-files`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetIncidentFilesQueryKey = (params?: GetIncidentFilesParams,) => {
    return [
    `/api/v1/incident-files`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetIncidentFilesQueryOptions = <TData = Awaited<ReturnType<typeof getIncidentFiles>>, TError = void>(params?: GetIncidentFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFiles>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetIncidentFilesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getIncidentFiles>>> = ({ signal }) => getIncidentFiles(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getIncidentFiles>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetIncidentFilesQueryResult = NonNullable<Awaited<ReturnType<typeof getIncidentFiles>>>
export type GetIncidentFilesQueryError = void


export function useGetIncidentFiles<TData = Awaited<ReturnType<typeof getIncidentFiles>>, TError = void>(
 params: undefined |  GetIncidentFilesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFiles>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentFiles>>,
          TError,
          Awaited<ReturnType<typeof getIncidentFiles>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentFiles<TData = Awaited<ReturnType<typeof getIncidentFiles>>, TError = void>(
 params?: GetIncidentFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFiles>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentFiles>>,
          TError,
          Awaited<ReturnType<typeof getIncidentFiles>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentFiles<TData = Awaited<ReturnType<typeof getIncidentFiles>>, TError = void>(
 params?: GetIncidentFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFiles>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all incident files
 */

export function useGetIncidentFiles<TData = Awaited<ReturnType<typeof getIncidentFiles>>, TError = void>(
 params?: GetIncidentFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFiles>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetIncidentFilesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create incident file
 */
export const createIncidentFile = (
    incidentFileCreateBody: IncidentFileCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentFileResponse>(
      {url: `/api/v1/incident-files`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: incidentFileCreateBody, signal
    },
      );
    }
  


export const getCreateIncidentFileMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createIncidentFile>>, TError,{data: IncidentFileCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createIncidentFile>>, TError,{data: IncidentFileCreateBody}, TContext> => {

const mutationKey = ['createIncidentFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createIncidentFile>>, {data: IncidentFileCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createIncidentFile(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateIncidentFileMutationResult = NonNullable<Awaited<ReturnType<typeof createIncidentFile>>>
    export type CreateIncidentFileMutationBody = IncidentFileCreateBody
    export type CreateIncidentFileMutationError = void

    /**
 * @summary Create incident file
 */
export const useCreateIncidentFile = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createIncidentFile>>, TError,{data: IncidentFileCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createIncidentFile>>,
        TError,
        {data: IncidentFileCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateIncidentFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get incident file by ID
 */
export const getIncidentFileById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentFileResponse>(
      {url: `/api/v1/incident-files/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetIncidentFileByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/incident-files/${id}`
    ] as const;
    }

    
export const getGetIncidentFileByIdQueryOptions = <TData = Awaited<ReturnType<typeof getIncidentFileById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFileById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetIncidentFileByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getIncidentFileById>>> = ({ signal }) => getIncidentFileById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getIncidentFileById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetIncidentFileByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getIncidentFileById>>>
export type GetIncidentFileByIdQueryError = void


export function useGetIncidentFileById<TData = Awaited<ReturnType<typeof getIncidentFileById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFileById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentFileById>>,
          TError,
          Awaited<ReturnType<typeof getIncidentFileById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentFileById<TData = Awaited<ReturnType<typeof getIncidentFileById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFileById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentFileById>>,
          TError,
          Awaited<ReturnType<typeof getIncidentFileById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentFileById<TData = Awaited<ReturnType<typeof getIncidentFileById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFileById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get incident file by ID
 */

export function useGetIncidentFileById<TData = Awaited<ReturnType<typeof getIncidentFileById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentFileById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetIncidentFileByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update incident file
 */
export const updateIncidentFile = (
    id: string,
    incidentFileUpdateBody: IncidentFileUpdateBody,
 ) => {
      
      
      return mainInstance<IncidentFileResponse>(
      {url: `/api/v1/incident-files/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: incidentFileUpdateBody
    },
      );
    }
  


export const getUpdateIncidentFileMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateIncidentFile>>, TError,{id: string;data: IncidentFileUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateIncidentFile>>, TError,{id: string;data: IncidentFileUpdateBody}, TContext> => {

const mutationKey = ['updateIncidentFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateIncidentFile>>, {id: string;data: IncidentFileUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateIncidentFile(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateIncidentFileMutationResult = NonNullable<Awaited<ReturnType<typeof updateIncidentFile>>>
    export type UpdateIncidentFileMutationBody = IncidentFileUpdateBody
    export type UpdateIncidentFileMutationError = void

    /**
 * @summary Update incident file
 */
export const useUpdateIncidentFile = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateIncidentFile>>, TError,{id: string;data: IncidentFileUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateIncidentFile>>,
        TError,
        {id: string;data: IncidentFileUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateIncidentFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete incident file
 */
export const deleteIncidentFile = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteIncidentFile200>(
      {url: `/api/v1/incident-files/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteIncidentFileMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteIncidentFile>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteIncidentFile>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteIncidentFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteIncidentFile>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteIncidentFile(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteIncidentFileMutationResult = NonNullable<Awaited<ReturnType<typeof deleteIncidentFile>>>
    
    export type DeleteIncidentFileMutationError = void

    /**
 * @summary Delete incident file
 */
export const useDeleteIncidentFile = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteIncidentFile>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteIncidentFile>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteIncidentFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    