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
  ContractTypeCreateBody,
  ContractTypeDeleteResponse,
  ContractTypeListResponse,
  ContractTypeResponse,
  ContractTypeUpdateBody,
  ErrorResponse,
  GetContractTypesParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List global and caller-owned contract templates
 */
export const getContractTypes = (
    params?: GetContractTypesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractTypeListResponse>(
      {url: `/api/v1/contract-types`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetContractTypesQueryKey = (params?: GetContractTypesParams,) => {
    return [
    `/api/v1/contract-types`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetContractTypesQueryOptions = <TData = Awaited<ReturnType<typeof getContractTypes>>, TError = ErrorResponse>(params?: GetContractTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypes>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContractTypesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContractTypes>>> = ({ signal }) => getContractTypes(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContractTypes>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContractTypesQueryResult = NonNullable<Awaited<ReturnType<typeof getContractTypes>>>
export type GetContractTypesQueryError = ErrorResponse


export function useGetContractTypes<TData = Awaited<ReturnType<typeof getContractTypes>>, TError = ErrorResponse>(
 params: undefined |  GetContractTypesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypes>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractTypes>>,
          TError,
          Awaited<ReturnType<typeof getContractTypes>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractTypes<TData = Awaited<ReturnType<typeof getContractTypes>>, TError = ErrorResponse>(
 params?: GetContractTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypes>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractTypes>>,
          TError,
          Awaited<ReturnType<typeof getContractTypes>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractTypes<TData = Awaited<ReturnType<typeof getContractTypes>>, TError = ErrorResponse>(
 params?: GetContractTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypes>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List global and caller-owned contract templates
 */

export function useGetContractTypes<TData = Awaited<ReturnType<typeof getContractTypes>>, TError = ErrorResponse>(
 params?: GetContractTypesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypes>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContractTypesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create an Owner-private or Admin-managed platform contract type
 */
export const createContractType = (
    contractTypeCreateBody: ContractTypeCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractTypeResponse>(
      {url: `/api/v1/contract-types`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractTypeCreateBody, signal
    },
      );
    }
  


export const getCreateContractTypeMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContractType>>, TError,{data: ContractTypeCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createContractType>>, TError,{data: ContractTypeCreateBody}, TContext> => {

const mutationKey = ['createContractType'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createContractType>>, {data: ContractTypeCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createContractType(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateContractTypeMutationResult = NonNullable<Awaited<ReturnType<typeof createContractType>>>
    export type CreateContractTypeMutationBody = ContractTypeCreateBody
    export type CreateContractTypeMutationError = ErrorResponse

    /**
 * @summary Create an Owner-private or Admin-managed platform contract type
 */
export const useCreateContractType = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContractType>>, TError,{data: ContractTypeCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createContractType>>,
        TError,
        {data: ContractTypeCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateContractTypeMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get a global or caller-owned contract type
 */
export const getContractTypeById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractTypeResponse>(
      {url: `/api/v1/contract-types/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetContractTypeByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/contract-types/${id}`
    ] as const;
    }

    
export const getGetContractTypeByIdQueryOptions = <TData = Awaited<ReturnType<typeof getContractTypeById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypeById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContractTypeByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContractTypeById>>> = ({ signal }) => getContractTypeById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContractTypeById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContractTypeByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getContractTypeById>>>
export type GetContractTypeByIdQueryError = ErrorResponse


export function useGetContractTypeById<TData = Awaited<ReturnType<typeof getContractTypeById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypeById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractTypeById>>,
          TError,
          Awaited<ReturnType<typeof getContractTypeById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractTypeById<TData = Awaited<ReturnType<typeof getContractTypeById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypeById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractTypeById>>,
          TError,
          Awaited<ReturnType<typeof getContractTypeById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractTypeById<TData = Awaited<ReturnType<typeof getContractTypeById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypeById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get a global or caller-owned contract type
 */

export function useGetContractTypeById<TData = Awaited<ReturnType<typeof getContractTypeById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractTypeById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContractTypeByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update an owned contract type or an Admin-managed type
 */
export const updateContractType = (
    id: string,
    contractTypeUpdateBody: ContractTypeUpdateBody,
 ) => {
      
      
      return mainInstance<ContractTypeResponse>(
      {url: `/api/v1/contract-types/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: contractTypeUpdateBody
    },
      );
    }
  


export const getUpdateContractTypeMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContractType>>, TError,{id: string;data: ContractTypeUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateContractType>>, TError,{id: string;data: ContractTypeUpdateBody}, TContext> => {

const mutationKey = ['updateContractType'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateContractType>>, {id: string;data: ContractTypeUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateContractType(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateContractTypeMutationResult = NonNullable<Awaited<ReturnType<typeof updateContractType>>>
    export type UpdateContractTypeMutationBody = ContractTypeUpdateBody
    export type UpdateContractTypeMutationError = ErrorResponse

    /**
 * @summary Update an owned contract type or an Admin-managed type
 */
export const useUpdateContractType = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContractType>>, TError,{id: string;data: ContractTypeUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateContractType>>,
        TError,
        {id: string;data: ContractTypeUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateContractTypeMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Retire an owned contract type or an Admin-managed type
 */
export const deleteContractType = (
    id: string,
 ) => {
      
      
      return mainInstance<ContractTypeDeleteResponse>(
      {url: `/api/v1/contract-types/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteContractTypeMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteContractType>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteContractType>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteContractType'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteContractType>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteContractType(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteContractTypeMutationResult = NonNullable<Awaited<ReturnType<typeof deleteContractType>>>
    
    export type DeleteContractTypeMutationError = ErrorResponse

    /**
 * @summary Retire an owned contract type or an Admin-managed type
 */
export const useDeleteContractType = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteContractType>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteContractType>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteContractTypeMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    