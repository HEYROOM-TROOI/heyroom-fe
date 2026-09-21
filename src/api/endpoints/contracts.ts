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
  ContractCreateBody,
  ContractListResponse,
  ContractResponse,
  ContractUpdateBody,
  DeleteContract200,
  ErrorResponse,
  GetContractsParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Returns paginated list of contracts. By default, soft-deleted records are excluded (deleted_at==null).
 * @summary Get all contracts
 */
export const getContracts = (
    params?: GetContractsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractListResponse>(
      {url: `/api/v1/contracts`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetContractsQueryKey = (params?: GetContractsParams,) => {
    return [
    `/api/v1/contracts`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetContractsQueryOptions = <TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(params?: GetContractsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContractsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContracts>>> = ({ signal }) => getContracts(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContractsQueryResult = NonNullable<Awaited<ReturnType<typeof getContracts>>>
export type GetContractsQueryError = ErrorResponse


export function useGetContracts<TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(
 params: undefined |  GetContractsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContracts>>,
          TError,
          Awaited<ReturnType<typeof getContracts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContracts<TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(
 params?: GetContractsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContracts>>,
          TError,
          Awaited<ReturnType<typeof getContracts>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContracts<TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(
 params?: GetContractsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all contracts
 */

export function useGetContracts<TData = Awaited<ReturnType<typeof getContracts>>, TError = ErrorResponse>(
 params?: GetContractsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContracts>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContractsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Create a contract for a resident. Requires resident_id and contract_number.
 * @summary Create a new contract
 */
export const createContract = (
    contractCreateBody: ContractCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractCreateBody, signal
    },
      );
    }
  


export const getCreateContractMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContract>>, TError,{data: ContractCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createContract>>, TError,{data: ContractCreateBody}, TContext> => {

const mutationKey = ['createContract'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createContract>>, {data: ContractCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createContract(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateContractMutationResult = NonNullable<Awaited<ReturnType<typeof createContract>>>
    export type CreateContractMutationBody = ContractCreateBody
    export type CreateContractMutationError = ErrorResponse

    /**
 * @summary Create a new contract
 */
export const useCreateContract = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContract>>, TError,{data: ContractCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createContract>>,
        TError,
        {data: ContractCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateContractMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get contract by ID
 */
export const getContractById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetContractByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/contracts/${id}`
    ] as const;
    }

    
export const getGetContractByIdQueryOptions = <TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContractByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContractById>>> = ({ signal }) => getContractById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContractByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getContractById>>>
export type GetContractByIdQueryError = ErrorResponse


export function useGetContractById<TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractById>>,
          TError,
          Awaited<ReturnType<typeof getContractById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractById<TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractById>>,
          TError,
          Awaited<ReturnType<typeof getContractById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractById<TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get contract by ID
 */

export function useGetContractById<TData = Awaited<ReturnType<typeof getContractById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContractByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Update contract details. All fields are optional.
 * @summary Update contract
 */
export const updateContract = (
    id: string,
    contractUpdateBody: ContractUpdateBody,
 ) => {
      
      
      return mainInstance<ContractResponse>(
      {url: `/api/v1/contracts/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: contractUpdateBody
    },
      );
    }
  


export const getUpdateContractMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContract>>, TError,{id: string;data: ContractUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateContract>>, TError,{id: string;data: ContractUpdateBody}, TContext> => {

const mutationKey = ['updateContract'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateContract>>, {id: string;data: ContractUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateContract(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateContractMutationResult = NonNullable<Awaited<ReturnType<typeof updateContract>>>
    export type UpdateContractMutationBody = ContractUpdateBody
    export type UpdateContractMutationError = ErrorResponse

    /**
 * @summary Update contract
 */
export const useUpdateContract = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContract>>, TError,{id: string;data: ContractUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateContract>>,
        TError,
        {id: string;data: ContractUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateContractMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete contract (soft delete)
 */
export const deleteContract = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteContract200>(
      {url: `/api/v1/contracts/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteContractMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteContract>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteContract>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteContract'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteContract>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteContract(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteContractMutationResult = NonNullable<Awaited<ReturnType<typeof deleteContract>>>
    
    export type DeleteContractMutationError = ErrorResponse

    /**
 * @summary Delete contract (soft delete)
 */
export const useDeleteContract = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteContract>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteContract>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteContractMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    