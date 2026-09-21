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
  BedCreateBody,
  BedListResponse,
  BedResponse,
  BedUpdateBody,
  DeleteBed200,
  ForceDeleteBed200,
  GetBedsParams,
  RestoreBed200,
  RestoreBedParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Returns list of beds. By default, soft-deleted records are excluded (deleted_at==null). To include soft-deleted records, omit the filters parameter or use filters=deleted_at!=null.
 * @summary Get all beds
 */
export const getBeds = (
    params?: GetBedsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BedListResponse>(
      {url: `/api/v1/beds`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetBedsQueryKey = (params?: GetBedsParams,) => {
    return [
    `/api/v1/beds`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetBedsQueryOptions = <TData = Awaited<ReturnType<typeof getBeds>>, TError = void>(params?: GetBedsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBeds>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBedsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBeds>>> = ({ signal }) => getBeds(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBeds>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBedsQueryResult = NonNullable<Awaited<ReturnType<typeof getBeds>>>
export type GetBedsQueryError = void


export function useGetBeds<TData = Awaited<ReturnType<typeof getBeds>>, TError = void>(
 params: undefined |  GetBedsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBeds>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBeds>>,
          TError,
          Awaited<ReturnType<typeof getBeds>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBeds<TData = Awaited<ReturnType<typeof getBeds>>, TError = void>(
 params?: GetBedsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBeds>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBeds>>,
          TError,
          Awaited<ReturnType<typeof getBeds>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBeds<TData = Awaited<ReturnType<typeof getBeds>>, TError = void>(
 params?: GetBedsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBeds>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all beds
 */

export function useGetBeds<TData = Awaited<ReturnType<typeof getBeds>>, TError = void>(
 params?: GetBedsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBeds>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetBedsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create bed
 */
export const createBed = (
    bedCreateBody: BedCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BedResponse>(
      {url: `/api/v1/beds`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: bedCreateBody, signal
    },
      );
    }
  


export const getCreateBedMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createBed>>, TError,{data: BedCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createBed>>, TError,{data: BedCreateBody}, TContext> => {

const mutationKey = ['createBed'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createBed>>, {data: BedCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createBed(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateBedMutationResult = NonNullable<Awaited<ReturnType<typeof createBed>>>
    export type CreateBedMutationBody = BedCreateBody
    export type CreateBedMutationError = void

    /**
 * @summary Create bed
 */
export const useCreateBed = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createBed>>, TError,{data: BedCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createBed>>,
        TError,
        {data: BedCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateBedMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get bed by ID
 */
export const getBedById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BedResponse>(
      {url: `/api/v1/beds/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetBedByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/beds/${id}`
    ] as const;
    }

    
export const getGetBedByIdQueryOptions = <TData = Awaited<ReturnType<typeof getBedById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBedById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBedByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBedById>>> = ({ signal }) => getBedById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBedById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBedByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getBedById>>>
export type GetBedByIdQueryError = void


export function useGetBedById<TData = Awaited<ReturnType<typeof getBedById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBedById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBedById>>,
          TError,
          Awaited<ReturnType<typeof getBedById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBedById<TData = Awaited<ReturnType<typeof getBedById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBedById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBedById>>,
          TError,
          Awaited<ReturnType<typeof getBedById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBedById<TData = Awaited<ReturnType<typeof getBedById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBedById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get bed by ID
 */

export function useGetBedById<TData = Awaited<ReturnType<typeof getBedById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBedById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetBedByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update bed
 */
export const updateBed = (
    id: string,
    bedUpdateBody: BedUpdateBody,
 ) => {
      
      
      return mainInstance<BedResponse>(
      {url: `/api/v1/beds/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: bedUpdateBody
    },
      );
    }
  


export const getUpdateBedMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateBed>>, TError,{id: string;data: BedUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateBed>>, TError,{id: string;data: BedUpdateBody}, TContext> => {

const mutationKey = ['updateBed'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateBed>>, {id: string;data: BedUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateBed(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateBedMutationResult = NonNullable<Awaited<ReturnType<typeof updateBed>>>
    export type UpdateBedMutationBody = BedUpdateBody
    export type UpdateBedMutationError = void

    /**
 * @summary Update bed
 */
export const useUpdateBed = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateBed>>, TError,{id: string;data: BedUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateBed>>,
        TError,
        {id: string;data: BedUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateBedMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete bed
 */
export const deleteBed = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteBed200>(
      {url: `/api/v1/beds/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteBedMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteBed>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteBed>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteBed'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteBed>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteBed(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteBedMutationResult = NonNullable<Awaited<ReturnType<typeof deleteBed>>>
    
    export type DeleteBedMutationError = void

    /**
 * @summary Delete bed
 */
export const useDeleteBed = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteBed>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteBed>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteBedMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Restores a soft-deleted bed by setting deleted_at = null. Use force=true to bypass unique constraint checks.
 * @summary Restore a soft-deleted bed
 */
export const restoreBed = (
    id: string,
    params?: RestoreBedParams,
 ) => {
      
      
      return mainInstance<RestoreBed200>(
      {url: `/api/v1/beds/${id}/restore`, method: 'PUT',
        params
    },
      );
    }
  


export const getRestoreBedMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreBed>>, TError,{id: string;params?: RestoreBedParams}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof restoreBed>>, TError,{id: string;params?: RestoreBedParams}, TContext> => {

const mutationKey = ['restoreBed'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof restoreBed>>, {id: string;params?: RestoreBedParams}> = (props) => {
          const {id,params} = props ?? {};

          return  restoreBed(id,params,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RestoreBedMutationResult = NonNullable<Awaited<ReturnType<typeof restoreBed>>>
    
    export type RestoreBedMutationError = void

    /**
 * @summary Restore a soft-deleted bed
 */
export const useRestoreBed = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreBed>>, TError,{id: string;params?: RestoreBedParams}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof restoreBed>>,
        TError,
        {id: string;params?: RestoreBedParams},
        TContext
      > => {

      const mutationOptions = getRestoreBedMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Permanently deletes a bed from the database. Cannot be undone.
 * @summary Permanently delete a bed
 */
export const forceDeleteBed = (
    id: string,
 ) => {
      
      
      return mainInstance<ForceDeleteBed200>(
      {url: `/api/v1/beds/${id}/force`, method: 'DELETE'
    },
      );
    }
  


export const getForceDeleteBedMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteBed>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof forceDeleteBed>>, TError,{id: string}, TContext> => {

const mutationKey = ['forceDeleteBed'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof forceDeleteBed>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  forceDeleteBed(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ForceDeleteBedMutationResult = NonNullable<Awaited<ReturnType<typeof forceDeleteBed>>>
    
    export type ForceDeleteBedMutationError = void

    /**
 * @summary Permanently delete a bed
 */
export const useForceDeleteBed = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteBed>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof forceDeleteBed>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getForceDeleteBedMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    