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
  DeleteSchemaMigration200,
  GetSchemaMigrationsParams,
  SchemaMigrationCreateBody,
  SchemaMigrationListResponse,
  SchemaMigrationResponse,
  SchemaMigrationUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all schema migrations
 */
export const getSchemaMigrations = (
    params?: GetSchemaMigrationsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<SchemaMigrationListResponse>(
      {url: `/api/v1/schema-migrations`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetSchemaMigrationsQueryKey = (params?: GetSchemaMigrationsParams,) => {
    return [
    `/api/v1/schema-migrations`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetSchemaMigrationsQueryOptions = <TData = Awaited<ReturnType<typeof getSchemaMigrations>>, TError = void>(params?: GetSchemaMigrationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrations>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetSchemaMigrationsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getSchemaMigrations>>> = ({ signal }) => getSchemaMigrations(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrations>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetSchemaMigrationsQueryResult = NonNullable<Awaited<ReturnType<typeof getSchemaMigrations>>>
export type GetSchemaMigrationsQueryError = void


export function useGetSchemaMigrations<TData = Awaited<ReturnType<typeof getSchemaMigrations>>, TError = void>(
 params: undefined |  GetSchemaMigrationsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrations>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSchemaMigrations>>,
          TError,
          Awaited<ReturnType<typeof getSchemaMigrations>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSchemaMigrations<TData = Awaited<ReturnType<typeof getSchemaMigrations>>, TError = void>(
 params?: GetSchemaMigrationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrations>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSchemaMigrations>>,
          TError,
          Awaited<ReturnType<typeof getSchemaMigrations>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSchemaMigrations<TData = Awaited<ReturnType<typeof getSchemaMigrations>>, TError = void>(
 params?: GetSchemaMigrationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrations>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all schema migrations
 */

export function useGetSchemaMigrations<TData = Awaited<ReturnType<typeof getSchemaMigrations>>, TError = void>(
 params?: GetSchemaMigrationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrations>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetSchemaMigrationsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create schema migration
 */
export const createSchemaMigration = (
    schemaMigrationCreateBody: SchemaMigrationCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<SchemaMigrationResponse>(
      {url: `/api/v1/schema-migrations`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: schemaMigrationCreateBody, signal
    },
      );
    }
  


export const getCreateSchemaMigrationMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createSchemaMigration>>, TError,{data: SchemaMigrationCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createSchemaMigration>>, TError,{data: SchemaMigrationCreateBody}, TContext> => {

const mutationKey = ['createSchemaMigration'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createSchemaMigration>>, {data: SchemaMigrationCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createSchemaMigration(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateSchemaMigrationMutationResult = NonNullable<Awaited<ReturnType<typeof createSchemaMigration>>>
    export type CreateSchemaMigrationMutationBody = SchemaMigrationCreateBody
    export type CreateSchemaMigrationMutationError = void

    /**
 * @summary Create schema migration
 */
export const useCreateSchemaMigration = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createSchemaMigration>>, TError,{data: SchemaMigrationCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createSchemaMigration>>,
        TError,
        {data: SchemaMigrationCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateSchemaMigrationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get schema migration by ID
 */
export const getSchemaMigrationById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<SchemaMigrationResponse>(
      {url: `/api/v1/schema-migrations/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetSchemaMigrationByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/schema-migrations/${id}`
    ] as const;
    }

    
export const getGetSchemaMigrationByIdQueryOptions = <TData = Awaited<ReturnType<typeof getSchemaMigrationById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrationById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetSchemaMigrationByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getSchemaMigrationById>>> = ({ signal }) => getSchemaMigrationById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrationById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetSchemaMigrationByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getSchemaMigrationById>>>
export type GetSchemaMigrationByIdQueryError = void


export function useGetSchemaMigrationById<TData = Awaited<ReturnType<typeof getSchemaMigrationById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrationById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSchemaMigrationById>>,
          TError,
          Awaited<ReturnType<typeof getSchemaMigrationById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSchemaMigrationById<TData = Awaited<ReturnType<typeof getSchemaMigrationById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrationById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSchemaMigrationById>>,
          TError,
          Awaited<ReturnType<typeof getSchemaMigrationById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetSchemaMigrationById<TData = Awaited<ReturnType<typeof getSchemaMigrationById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrationById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get schema migration by ID
 */

export function useGetSchemaMigrationById<TData = Awaited<ReturnType<typeof getSchemaMigrationById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSchemaMigrationById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetSchemaMigrationByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update schema migration
 */
export const updateSchemaMigration = (
    id: string,
    schemaMigrationUpdateBody: SchemaMigrationUpdateBody,
 ) => {
      
      
      return mainInstance<SchemaMigrationResponse>(
      {url: `/api/v1/schema-migrations/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: schemaMigrationUpdateBody
    },
      );
    }
  


export const getUpdateSchemaMigrationMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateSchemaMigration>>, TError,{id: string;data: SchemaMigrationUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateSchemaMigration>>, TError,{id: string;data: SchemaMigrationUpdateBody}, TContext> => {

const mutationKey = ['updateSchemaMigration'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateSchemaMigration>>, {id: string;data: SchemaMigrationUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateSchemaMigration(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateSchemaMigrationMutationResult = NonNullable<Awaited<ReturnType<typeof updateSchemaMigration>>>
    export type UpdateSchemaMigrationMutationBody = SchemaMigrationUpdateBody
    export type UpdateSchemaMigrationMutationError = void

    /**
 * @summary Update schema migration
 */
export const useUpdateSchemaMigration = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateSchemaMigration>>, TError,{id: string;data: SchemaMigrationUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateSchemaMigration>>,
        TError,
        {id: string;data: SchemaMigrationUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateSchemaMigrationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete schema migration
 */
export const deleteSchemaMigration = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteSchemaMigration200>(
      {url: `/api/v1/schema-migrations/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteSchemaMigrationMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteSchemaMigration>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteSchemaMigration>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteSchemaMigration'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteSchemaMigration>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteSchemaMigration(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteSchemaMigrationMutationResult = NonNullable<Awaited<ReturnType<typeof deleteSchemaMigration>>>
    
    export type DeleteSchemaMigrationMutationError = void

    /**
 * @summary Delete schema migration
 */
export const useDeleteSchemaMigration = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteSchemaMigration>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteSchemaMigration>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteSchemaMigrationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    