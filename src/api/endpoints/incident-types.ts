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
  DeleteIncidentType200,
  GetIncidentTypesParams,
  IncidentTypeCreateBody,
  IncidentTypeListResponse,
  IncidentTypeResponse,
  IncidentTypeUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all incident types
 */
export const getIncidentTypes = (
    params?: GetIncidentTypesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentTypeListResponse>(
      {url: `/api/v1/incident-types`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetIncidentTypesQueryKey = (params?: GetIncidentTypesParams,) => {
    return [
    `/api/v1/incident-types`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetIncidentTypesQueryOptions = <TData = Awaited<ReturnType<typeof getIncidentTypes>>, TError = void>(params?: GetIncidentTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypes>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetIncidentTypesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getIncidentTypes>>> = ({ signal }) => getIncidentTypes(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypes>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetIncidentTypesQueryResult = NonNullable<Awaited<ReturnType<typeof getIncidentTypes>>>
export type GetIncidentTypesQueryError = void


export function useGetIncidentTypes<TData = Awaited<ReturnType<typeof getIncidentTypes>>, TError = void>(
 params: undefined |  GetIncidentTypesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypes>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentTypes>>,
          TError,
          Awaited<ReturnType<typeof getIncidentTypes>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentTypes<TData = Awaited<ReturnType<typeof getIncidentTypes>>, TError = void>(
 params?: GetIncidentTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypes>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentTypes>>,
          TError,
          Awaited<ReturnType<typeof getIncidentTypes>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentTypes<TData = Awaited<ReturnType<typeof getIncidentTypes>>, TError = void>(
 params?: GetIncidentTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypes>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all incident types
 */

export function useGetIncidentTypes<TData = Awaited<ReturnType<typeof getIncidentTypes>>, TError = void>(
 params?: GetIncidentTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypes>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetIncidentTypesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create incident type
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
  


export const getCreateIncidentTypeMutationOptions = <TError = void,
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
    export type CreateIncidentTypeMutationError = void

    /**
 * @summary Create incident type
 */
export const useCreateIncidentType = <TError = void,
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
 * @summary Get incident type by ID
 */
export const getIncidentTypeById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<IncidentTypeResponse>(
      {url: `/api/v1/incident-types/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetIncidentTypeByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/incident-types/${id}`
    ] as const;
    }

    
export const getGetIncidentTypeByIdQueryOptions = <TData = Awaited<ReturnType<typeof getIncidentTypeById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypeById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetIncidentTypeByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getIncidentTypeById>>> = ({ signal }) => getIncidentTypeById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypeById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetIncidentTypeByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getIncidentTypeById>>>
export type GetIncidentTypeByIdQueryError = void


export function useGetIncidentTypeById<TData = Awaited<ReturnType<typeof getIncidentTypeById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypeById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentTypeById>>,
          TError,
          Awaited<ReturnType<typeof getIncidentTypeById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentTypeById<TData = Awaited<ReturnType<typeof getIncidentTypeById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypeById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getIncidentTypeById>>,
          TError,
          Awaited<ReturnType<typeof getIncidentTypeById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetIncidentTypeById<TData = Awaited<ReturnType<typeof getIncidentTypeById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypeById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get incident type by ID
 */

export function useGetIncidentTypeById<TData = Awaited<ReturnType<typeof getIncidentTypeById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getIncidentTypeById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetIncidentTypeByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update incident type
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
  


export const getUpdateIncidentTypeMutationOptions = <TError = void,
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
    export type UpdateIncidentTypeMutationError = void

    /**
 * @summary Update incident type
 */
export const useUpdateIncidentType = <TError = void,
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
 * @summary Delete incident type
 */
export const deleteIncidentType = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteIncidentType200>(
      {url: `/api/v1/incident-types/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteIncidentTypeMutationOptions = <TError = void,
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
    
    export type DeleteIncidentTypeMutationError = void

    /**
 * @summary Delete incident type
 */
export const useDeleteIncidentType = <TError = void,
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
    