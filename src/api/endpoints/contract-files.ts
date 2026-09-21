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
  ContractFileCreateBody,
  ContractFileListResponse,
  ContractFileResponse,
  ContractFileUpdateBody,
  DeleteContractFile200,
  ErrorResponse,
  GetContractFilesParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Returns paginated list of contract file attachments. By default, soft-deleted records are excluded.
 * @summary Get all contract files
 */
export const getContractFiles = (
    params?: GetContractFilesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractFileListResponse>(
      {url: `/api/v1/contract-files`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetContractFilesQueryKey = (params?: GetContractFilesParams,) => {
    return [
    `/api/v1/contract-files`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetContractFilesQueryOptions = <TData = Awaited<ReturnType<typeof getContractFiles>>, TError = ErrorResponse>(params?: GetContractFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFiles>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContractFilesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContractFiles>>> = ({ signal }) => getContractFiles(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContractFiles>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContractFilesQueryResult = NonNullable<Awaited<ReturnType<typeof getContractFiles>>>
export type GetContractFilesQueryError = ErrorResponse


export function useGetContractFiles<TData = Awaited<ReturnType<typeof getContractFiles>>, TError = ErrorResponse>(
 params: undefined |  GetContractFilesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFiles>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractFiles>>,
          TError,
          Awaited<ReturnType<typeof getContractFiles>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractFiles<TData = Awaited<ReturnType<typeof getContractFiles>>, TError = ErrorResponse>(
 params?: GetContractFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFiles>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractFiles>>,
          TError,
          Awaited<ReturnType<typeof getContractFiles>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractFiles<TData = Awaited<ReturnType<typeof getContractFiles>>, TError = ErrorResponse>(
 params?: GetContractFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFiles>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all contract files
 */

export function useGetContractFiles<TData = Awaited<ReturnType<typeof getContractFiles>>, TError = ErrorResponse>(
 params?: GetContractFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFiles>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContractFilesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Link an uploaded file to a contract as an attachment.
 * @summary Link file to contract
 */
export const createContractFile = (
    contractFileCreateBody: ContractFileCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractFileResponse>(
      {url: `/api/v1/contract-files`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: contractFileCreateBody, signal
    },
      );
    }
  


export const getCreateContractFileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContractFile>>, TError,{data: ContractFileCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createContractFile>>, TError,{data: ContractFileCreateBody}, TContext> => {

const mutationKey = ['createContractFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createContractFile>>, {data: ContractFileCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createContractFile(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateContractFileMutationResult = NonNullable<Awaited<ReturnType<typeof createContractFile>>>
    export type CreateContractFileMutationBody = ContractFileCreateBody
    export type CreateContractFileMutationError = ErrorResponse

    /**
 * @summary Link file to contract
 */
export const useCreateContractFile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createContractFile>>, TError,{data: ContractFileCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createContractFile>>,
        TError,
        {data: ContractFileCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateContractFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get contract file by ID
 */
export const getContractFileById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ContractFileResponse>(
      {url: `/api/v1/contract-files/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetContractFileByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/contract-files/${id}`
    ] as const;
    }

    
export const getGetContractFileByIdQueryOptions = <TData = Awaited<ReturnType<typeof getContractFileById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFileById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContractFileByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContractFileById>>> = ({ signal }) => getContractFileById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContractFileById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContractFileByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getContractFileById>>>
export type GetContractFileByIdQueryError = ErrorResponse


export function useGetContractFileById<TData = Awaited<ReturnType<typeof getContractFileById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFileById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractFileById>>,
          TError,
          Awaited<ReturnType<typeof getContractFileById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractFileById<TData = Awaited<ReturnType<typeof getContractFileById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFileById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContractFileById>>,
          TError,
          Awaited<ReturnType<typeof getContractFileById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetContractFileById<TData = Awaited<ReturnType<typeof getContractFileById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFileById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get contract file by ID
 */

export function useGetContractFileById<TData = Awaited<ReturnType<typeof getContractFileById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContractFileById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContractFileByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Update contract file metadata. All fields are optional.
 * @summary Update contract file
 */
export const updateContractFile = (
    id: string,
    contractFileUpdateBody: ContractFileUpdateBody,
 ) => {
      
      
      return mainInstance<ContractFileResponse>(
      {url: `/api/v1/contract-files/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: contractFileUpdateBody
    },
      );
    }
  


export const getUpdateContractFileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContractFile>>, TError,{id: string;data: ContractFileUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateContractFile>>, TError,{id: string;data: ContractFileUpdateBody}, TContext> => {

const mutationKey = ['updateContractFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateContractFile>>, {id: string;data: ContractFileUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateContractFile(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateContractFileMutationResult = NonNullable<Awaited<ReturnType<typeof updateContractFile>>>
    export type UpdateContractFileMutationBody = ContractFileUpdateBody
    export type UpdateContractFileMutationError = ErrorResponse

    /**
 * @summary Update contract file
 */
export const useUpdateContractFile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContractFile>>, TError,{id: string;data: ContractFileUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateContractFile>>,
        TError,
        {id: string;data: ContractFileUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateContractFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete contract file (soft delete)
 */
export const deleteContractFile = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteContractFile200>(
      {url: `/api/v1/contract-files/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteContractFileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteContractFile>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteContractFile>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteContractFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteContractFile>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteContractFile(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteContractFileMutationResult = NonNullable<Awaited<ReturnType<typeof deleteContractFile>>>
    
    export type DeleteContractFileMutationError = ErrorResponse

    /**
 * @summary Delete contract file (soft delete)
 */
export const useDeleteContractFile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteContractFile>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteContractFile>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteContractFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    