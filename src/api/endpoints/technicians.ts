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
  DeleteTechnician200,
  GetTechniciansParams,
  TechnicianCreateBody,
  TechnicianListResponse,
  TechnicianResponse,
  TechnicianUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all technicians
 */
export const getTechnicians = (
    params?: GetTechniciansParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<TechnicianListResponse>(
      {url: `/api/v1/technicians`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetTechniciansQueryKey = (params?: GetTechniciansParams,) => {
    return [
    `/api/v1/technicians`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetTechniciansQueryOptions = <TData = Awaited<ReturnType<typeof getTechnicians>>, TError = void>(params?: GetTechniciansParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicians>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetTechniciansQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getTechnicians>>> = ({ signal }) => getTechnicians(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getTechnicians>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetTechniciansQueryResult = NonNullable<Awaited<ReturnType<typeof getTechnicians>>>
export type GetTechniciansQueryError = void


export function useGetTechnicians<TData = Awaited<ReturnType<typeof getTechnicians>>, TError = void>(
 params: undefined |  GetTechniciansParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicians>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTechnicians>>,
          TError,
          Awaited<ReturnType<typeof getTechnicians>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetTechnicians<TData = Awaited<ReturnType<typeof getTechnicians>>, TError = void>(
 params?: GetTechniciansParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicians>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTechnicians>>,
          TError,
          Awaited<ReturnType<typeof getTechnicians>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetTechnicians<TData = Awaited<ReturnType<typeof getTechnicians>>, TError = void>(
 params?: GetTechniciansParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicians>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all technicians
 */

export function useGetTechnicians<TData = Awaited<ReturnType<typeof getTechnicians>>, TError = void>(
 params?: GetTechniciansParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicians>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetTechniciansQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create technician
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
  


export const getCreateTechnicianMutationOptions = <TError = void,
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
    export type CreateTechnicianMutationError = void

    /**
 * @summary Create technician
 */
export const useCreateTechnician = <TError = void,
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
 * @summary Get technician by ID
 */
export const getTechnicianById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<TechnicianResponse>(
      {url: `/api/v1/technicians/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetTechnicianByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/technicians/${id}`
    ] as const;
    }

    
export const getGetTechnicianByIdQueryOptions = <TData = Awaited<ReturnType<typeof getTechnicianById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicianById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetTechnicianByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getTechnicianById>>> = ({ signal }) => getTechnicianById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getTechnicianById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetTechnicianByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getTechnicianById>>>
export type GetTechnicianByIdQueryError = void


export function useGetTechnicianById<TData = Awaited<ReturnType<typeof getTechnicianById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicianById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTechnicianById>>,
          TError,
          Awaited<ReturnType<typeof getTechnicianById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetTechnicianById<TData = Awaited<ReturnType<typeof getTechnicianById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicianById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getTechnicianById>>,
          TError,
          Awaited<ReturnType<typeof getTechnicianById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetTechnicianById<TData = Awaited<ReturnType<typeof getTechnicianById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicianById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get technician by ID
 */

export function useGetTechnicianById<TData = Awaited<ReturnType<typeof getTechnicianById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getTechnicianById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetTechnicianByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update technician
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
  


export const getUpdateTechnicianMutationOptions = <TError = void,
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
    export type UpdateTechnicianMutationError = void

    /**
 * @summary Update technician
 */
export const useUpdateTechnician = <TError = void,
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
 * @summary Delete technician
 */
export const deleteTechnician = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteTechnician200>(
      {url: `/api/v1/technicians/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteTechnicianMutationOptions = <TError = void,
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
    
    export type DeleteTechnicianMutationError = void

    /**
 * @summary Delete technician
 */
export const useDeleteTechnician = <TError = void,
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
    