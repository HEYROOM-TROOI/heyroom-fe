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
  DeleteFileVariant200,
  FileVariantCreateBody,
  FileVariantListResponse,
  FileVariantResponse,
  FileVariantUpdateBody,
  GetFileVariantsParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all file variants
 */
export const getFileVariants = (
    params?: GetFileVariantsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<FileVariantListResponse>(
      {url: `/api/v1/file-variants`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetFileVariantsQueryKey = (params?: GetFileVariantsParams,) => {
    return [
    `/api/v1/file-variants`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetFileVariantsQueryOptions = <TData = Awaited<ReturnType<typeof getFileVariants>>, TError = void>(params?: GetFileVariantsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariants>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetFileVariantsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getFileVariants>>> = ({ signal }) => getFileVariants(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getFileVariants>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetFileVariantsQueryResult = NonNullable<Awaited<ReturnType<typeof getFileVariants>>>
export type GetFileVariantsQueryError = void


export function useGetFileVariants<TData = Awaited<ReturnType<typeof getFileVariants>>, TError = void>(
 params: undefined |  GetFileVariantsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariants>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileVariants>>,
          TError,
          Awaited<ReturnType<typeof getFileVariants>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileVariants<TData = Awaited<ReturnType<typeof getFileVariants>>, TError = void>(
 params?: GetFileVariantsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariants>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileVariants>>,
          TError,
          Awaited<ReturnType<typeof getFileVariants>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileVariants<TData = Awaited<ReturnType<typeof getFileVariants>>, TError = void>(
 params?: GetFileVariantsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariants>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all file variants
 */

export function useGetFileVariants<TData = Awaited<ReturnType<typeof getFileVariants>>, TError = void>(
 params?: GetFileVariantsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariants>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetFileVariantsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create file variant
 */
export const createFileVariant = (
    fileVariantCreateBody: FileVariantCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<FileVariantResponse>(
      {url: `/api/v1/file-variants`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: fileVariantCreateBody, signal
    },
      );
    }
  


export const getCreateFileVariantMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createFileVariant>>, TError,{data: FileVariantCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createFileVariant>>, TError,{data: FileVariantCreateBody}, TContext> => {

const mutationKey = ['createFileVariant'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createFileVariant>>, {data: FileVariantCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createFileVariant(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateFileVariantMutationResult = NonNullable<Awaited<ReturnType<typeof createFileVariant>>>
    export type CreateFileVariantMutationBody = FileVariantCreateBody
    export type CreateFileVariantMutationError = void

    /**
 * @summary Create file variant
 */
export const useCreateFileVariant = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createFileVariant>>, TError,{data: FileVariantCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createFileVariant>>,
        TError,
        {data: FileVariantCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateFileVariantMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get file variant by ID
 */
export const getFileVariantById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<FileVariantResponse>(
      {url: `/api/v1/file-variants/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetFileVariantByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/file-variants/${id}`
    ] as const;
    }

    
export const getGetFileVariantByIdQueryOptions = <TData = Awaited<ReturnType<typeof getFileVariantById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariantById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetFileVariantByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getFileVariantById>>> = ({ signal }) => getFileVariantById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getFileVariantById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetFileVariantByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getFileVariantById>>>
export type GetFileVariantByIdQueryError = void


export function useGetFileVariantById<TData = Awaited<ReturnType<typeof getFileVariantById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariantById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileVariantById>>,
          TError,
          Awaited<ReturnType<typeof getFileVariantById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileVariantById<TData = Awaited<ReturnType<typeof getFileVariantById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariantById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileVariantById>>,
          TError,
          Awaited<ReturnType<typeof getFileVariantById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileVariantById<TData = Awaited<ReturnType<typeof getFileVariantById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariantById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get file variant by ID
 */

export function useGetFileVariantById<TData = Awaited<ReturnType<typeof getFileVariantById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileVariantById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetFileVariantByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update file variant
 */
export const updateFileVariant = (
    id: string,
    fileVariantUpdateBody: FileVariantUpdateBody,
 ) => {
      
      
      return mainInstance<FileVariantResponse>(
      {url: `/api/v1/file-variants/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: fileVariantUpdateBody
    },
      );
    }
  


export const getUpdateFileVariantMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateFileVariant>>, TError,{id: string;data: FileVariantUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateFileVariant>>, TError,{id: string;data: FileVariantUpdateBody}, TContext> => {

const mutationKey = ['updateFileVariant'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateFileVariant>>, {id: string;data: FileVariantUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateFileVariant(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateFileVariantMutationResult = NonNullable<Awaited<ReturnType<typeof updateFileVariant>>>
    export type UpdateFileVariantMutationBody = FileVariantUpdateBody
    export type UpdateFileVariantMutationError = void

    /**
 * @summary Update file variant
 */
export const useUpdateFileVariant = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateFileVariant>>, TError,{id: string;data: FileVariantUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateFileVariant>>,
        TError,
        {id: string;data: FileVariantUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateFileVariantMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete file variant
 */
export const deleteFileVariant = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteFileVariant200>(
      {url: `/api/v1/file-variants/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteFileVariantMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteFileVariant>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteFileVariant>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteFileVariant'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteFileVariant>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteFileVariant(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteFileVariantMutationResult = NonNullable<Awaited<ReturnType<typeof deleteFileVariant>>>
    
    export type DeleteFileVariantMutationError = void

    /**
 * @summary Delete file variant
 */
export const useDeleteFileVariant = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteFileVariant>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteFileVariant>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteFileVariantMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    