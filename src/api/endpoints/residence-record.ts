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
  GetResidenceRecordsParams,
  ResidenceRecordCreateBody,
  ResidenceRecordListResponse,
  ResidenceRecordResponse,
  ResidenceRecordUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List scoped residence records
 */
export const getResidenceRecords = (
    params?: GetResidenceRecordsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidenceRecordListResponse>(
      {url: `/api/v1/residence-records`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetResidenceRecordsQueryKey = (params?: GetResidenceRecordsParams,) => {
    return [
    `/api/v1/residence-records`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetResidenceRecordsQueryOptions = <TData = Awaited<ReturnType<typeof getResidenceRecords>>, TError = ErrorResponse>(params?: GetResidenceRecordsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecords>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidenceRecordsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidenceRecords>>> = ({ signal }) => getResidenceRecords(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecords>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidenceRecordsQueryResult = NonNullable<Awaited<ReturnType<typeof getResidenceRecords>>>
export type GetResidenceRecordsQueryError = ErrorResponse


export function useGetResidenceRecords<TData = Awaited<ReturnType<typeof getResidenceRecords>>, TError = ErrorResponse>(
 params: undefined |  GetResidenceRecordsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecords>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceRecords>>,
          TError,
          Awaited<ReturnType<typeof getResidenceRecords>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceRecords<TData = Awaited<ReturnType<typeof getResidenceRecords>>, TError = ErrorResponse>(
 params?: GetResidenceRecordsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecords>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceRecords>>,
          TError,
          Awaited<ReturnType<typeof getResidenceRecords>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceRecords<TData = Awaited<ReturnType<typeof getResidenceRecords>>, TError = ErrorResponse>(
 params?: GetResidenceRecordsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecords>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List scoped residence records
 */

export function useGetResidenceRecords<TData = Awaited<ReturnType<typeof getResidenceRecords>>, TError = ErrorResponse>(
 params?: GetResidenceRecordsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecords>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidenceRecordsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create a residence record
 */
export const createResidenceRecord = (
    residenceRecordCreateBody: ResidenceRecordCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidenceRecordResponse>(
      {url: `/api/v1/residence-records`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residenceRecordCreateBody, signal
    },
      );
    }
  


export const getCreateResidenceRecordMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResidenceRecord>>, TError,{data: ResidenceRecordCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createResidenceRecord>>, TError,{data: ResidenceRecordCreateBody}, TContext> => {

const mutationKey = ['createResidenceRecord'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createResidenceRecord>>, {data: ResidenceRecordCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createResidenceRecord(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateResidenceRecordMutationResult = NonNullable<Awaited<ReturnType<typeof createResidenceRecord>>>
    export type CreateResidenceRecordMutationBody = ResidenceRecordCreateBody
    export type CreateResidenceRecordMutationError = ErrorResponse

    /**
 * @summary Create a residence record
 */
export const useCreateResidenceRecord = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResidenceRecord>>, TError,{data: ResidenceRecordCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createResidenceRecord>>,
        TError,
        {data: ResidenceRecordCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateResidenceRecordMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get a residence record
 */
export const getResidenceRecordById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidenceRecordResponse>(
      {url: `/api/v1/residence-records/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetResidenceRecordByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/residence-records/${id}`
    ] as const;
    }

    
export const getGetResidenceRecordByIdQueryOptions = <TData = Awaited<ReturnType<typeof getResidenceRecordById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidenceRecordByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidenceRecordById>>> = ({ signal }) => getResidenceRecordById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidenceRecordByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getResidenceRecordById>>>
export type GetResidenceRecordByIdQueryError = ErrorResponse


export function useGetResidenceRecordById<TData = Awaited<ReturnType<typeof getResidenceRecordById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceRecordById>>,
          TError,
          Awaited<ReturnType<typeof getResidenceRecordById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceRecordById<TData = Awaited<ReturnType<typeof getResidenceRecordById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidenceRecordById>>,
          TError,
          Awaited<ReturnType<typeof getResidenceRecordById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidenceRecordById<TData = Awaited<ReturnType<typeof getResidenceRecordById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get a residence record
 */

export function useGetResidenceRecordById<TData = Awaited<ReturnType<typeof getResidenceRecordById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidenceRecordById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidenceRecordByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update a residence record
 */
export const updateResidenceRecord = (
    id: string,
    residenceRecordUpdateBody: ResidenceRecordUpdateBody,
 ) => {
      
      
      return mainInstance<ResidenceRecordResponse>(
      {url: `/api/v1/residence-records/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: residenceRecordUpdateBody
    },
      );
    }
  


export const getUpdateResidenceRecordMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecord>>, TError,{id: string;data: ResidenceRecordUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecord>>, TError,{id: string;data: ResidenceRecordUpdateBody}, TContext> => {

const mutationKey = ['updateResidenceRecord'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateResidenceRecord>>, {id: string;data: ResidenceRecordUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateResidenceRecord(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateResidenceRecordMutationResult = NonNullable<Awaited<ReturnType<typeof updateResidenceRecord>>>
    export type UpdateResidenceRecordMutationBody = ResidenceRecordUpdateBody
    export type UpdateResidenceRecordMutationError = ErrorResponse

    /**
 * @summary Update a residence record
 */
export const useUpdateResidenceRecord = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidenceRecord>>, TError,{id: string;data: ResidenceRecordUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateResidenceRecord>>,
        TError,
        {id: string;data: ResidenceRecordUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateResidenceRecordMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    