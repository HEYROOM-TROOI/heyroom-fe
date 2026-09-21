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
  ApartmentCreateBody,
  ApartmentListResponse,
  ApartmentResponse,
  ApartmentUpdateBody,
  DeleteApartment200,
  ForceDeleteApartment200,
  GetApartmentsParams,
  RestoreApartment200,
  RestoreApartmentParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Returns list of apartments. By default, soft-deleted records are excluded (deleted_at==null). To include soft-deleted records, omit the filters parameter or use filters=deleted_at!=null.
 * @summary Get all apartments
 */
export const getApartments = (
    params?: GetApartmentsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ApartmentListResponse>(
      {url: `/api/v1/apartments`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetApartmentsQueryKey = (params?: GetApartmentsParams,) => {
    return [
    `/api/v1/apartments`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetApartmentsQueryOptions = <TData = Awaited<ReturnType<typeof getApartments>>, TError = void>(params?: GetApartmentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartments>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetApartmentsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getApartments>>> = ({ signal }) => getApartments(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getApartments>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetApartmentsQueryResult = NonNullable<Awaited<ReturnType<typeof getApartments>>>
export type GetApartmentsQueryError = void


export function useGetApartments<TData = Awaited<ReturnType<typeof getApartments>>, TError = void>(
 params: undefined |  GetApartmentsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartments>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getApartments>>,
          TError,
          Awaited<ReturnType<typeof getApartments>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetApartments<TData = Awaited<ReturnType<typeof getApartments>>, TError = void>(
 params?: GetApartmentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartments>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getApartments>>,
          TError,
          Awaited<ReturnType<typeof getApartments>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetApartments<TData = Awaited<ReturnType<typeof getApartments>>, TError = void>(
 params?: GetApartmentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartments>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all apartments
 */

export function useGetApartments<TData = Awaited<ReturnType<typeof getApartments>>, TError = void>(
 params?: GetApartmentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartments>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetApartmentsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create apartment
 */
export const createApartment = (
    apartmentCreateBody: ApartmentCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ApartmentResponse>(
      {url: `/api/v1/apartments`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: apartmentCreateBody, signal
    },
      );
    }
  


export const getCreateApartmentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createApartment>>, TError,{data: ApartmentCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createApartment>>, TError,{data: ApartmentCreateBody}, TContext> => {

const mutationKey = ['createApartment'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createApartment>>, {data: ApartmentCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createApartment(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateApartmentMutationResult = NonNullable<Awaited<ReturnType<typeof createApartment>>>
    export type CreateApartmentMutationBody = ApartmentCreateBody
    export type CreateApartmentMutationError = void

    /**
 * @summary Create apartment
 */
export const useCreateApartment = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createApartment>>, TError,{data: ApartmentCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createApartment>>,
        TError,
        {data: ApartmentCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateApartmentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get apartment by ID
 */
export const getApartmentById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ApartmentResponse>(
      {url: `/api/v1/apartments/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetApartmentByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/apartments/${id}`
    ] as const;
    }

    
export const getGetApartmentByIdQueryOptions = <TData = Awaited<ReturnType<typeof getApartmentById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartmentById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetApartmentByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getApartmentById>>> = ({ signal }) => getApartmentById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getApartmentById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetApartmentByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getApartmentById>>>
export type GetApartmentByIdQueryError = void


export function useGetApartmentById<TData = Awaited<ReturnType<typeof getApartmentById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartmentById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getApartmentById>>,
          TError,
          Awaited<ReturnType<typeof getApartmentById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetApartmentById<TData = Awaited<ReturnType<typeof getApartmentById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartmentById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getApartmentById>>,
          TError,
          Awaited<ReturnType<typeof getApartmentById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetApartmentById<TData = Awaited<ReturnType<typeof getApartmentById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartmentById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get apartment by ID
 */

export function useGetApartmentById<TData = Awaited<ReturnType<typeof getApartmentById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getApartmentById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetApartmentByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update apartment
 */
export const updateApartment = (
    id: string,
    apartmentUpdateBody: ApartmentUpdateBody,
 ) => {
      
      
      return mainInstance<ApartmentResponse>(
      {url: `/api/v1/apartments/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: apartmentUpdateBody
    },
      );
    }
  


export const getUpdateApartmentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateApartment>>, TError,{id: string;data: ApartmentUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateApartment>>, TError,{id: string;data: ApartmentUpdateBody}, TContext> => {

const mutationKey = ['updateApartment'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateApartment>>, {id: string;data: ApartmentUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateApartment(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateApartmentMutationResult = NonNullable<Awaited<ReturnType<typeof updateApartment>>>
    export type UpdateApartmentMutationBody = ApartmentUpdateBody
    export type UpdateApartmentMutationError = void

    /**
 * @summary Update apartment
 */
export const useUpdateApartment = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateApartment>>, TError,{id: string;data: ApartmentUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateApartment>>,
        TError,
        {id: string;data: ApartmentUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateApartmentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete apartment
 */
export const deleteApartment = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteApartment200>(
      {url: `/api/v1/apartments/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteApartmentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteApartment>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteApartment>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteApartment'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteApartment>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteApartment(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteApartmentMutationResult = NonNullable<Awaited<ReturnType<typeof deleteApartment>>>
    
    export type DeleteApartmentMutationError = void

    /**
 * @summary Delete apartment
 */
export const useDeleteApartment = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteApartment>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteApartment>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteApartmentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Restores a soft-deleted apartment by setting deleted_at = null. Use force=true to bypass unique constraint checks.
 * @summary Restore a soft-deleted apartment
 */
export const restoreApartment = (
    id: string,
    params?: RestoreApartmentParams,
 ) => {
      
      
      return mainInstance<RestoreApartment200>(
      {url: `/api/v1/apartments/${id}/restore`, method: 'PUT',
        params
    },
      );
    }
  


export const getRestoreApartmentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreApartment>>, TError,{id: string;params?: RestoreApartmentParams}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof restoreApartment>>, TError,{id: string;params?: RestoreApartmentParams}, TContext> => {

const mutationKey = ['restoreApartment'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof restoreApartment>>, {id: string;params?: RestoreApartmentParams}> = (props) => {
          const {id,params} = props ?? {};

          return  restoreApartment(id,params,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RestoreApartmentMutationResult = NonNullable<Awaited<ReturnType<typeof restoreApartment>>>
    
    export type RestoreApartmentMutationError = void

    /**
 * @summary Restore a soft-deleted apartment
 */
export const useRestoreApartment = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreApartment>>, TError,{id: string;params?: RestoreApartmentParams}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof restoreApartment>>,
        TError,
        {id: string;params?: RestoreApartmentParams},
        TContext
      > => {

      const mutationOptions = getRestoreApartmentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Permanently deletes an apartment from the database. Cannot be undone.
 * @summary Permanently delete an apartment
 */
export const forceDeleteApartment = (
    id: string,
 ) => {
      
      
      return mainInstance<ForceDeleteApartment200>(
      {url: `/api/v1/apartments/${id}/force`, method: 'DELETE'
    },
      );
    }
  


export const getForceDeleteApartmentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteApartment>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof forceDeleteApartment>>, TError,{id: string}, TContext> => {

const mutationKey = ['forceDeleteApartment'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof forceDeleteApartment>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  forceDeleteApartment(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ForceDeleteApartmentMutationResult = NonNullable<Awaited<ReturnType<typeof forceDeleteApartment>>>
    
    export type ForceDeleteApartmentMutationError = void

    /**
 * @summary Permanently delete an apartment
 */
export const useForceDeleteApartment = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteApartment>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof forceDeleteApartment>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getForceDeleteApartmentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    