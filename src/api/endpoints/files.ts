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
  BatchLinkRequest,
  BatchLinkResponse,
  ConfirmFileRequest,
  ConfirmFileUpload200,
  DeleteFile200,
  ErrorResponse,
  FileArrayResponse,
  FileLinkResponse,
  FileListResponse,
  FileMutateBody,
  FileResponse,
  FileUploadBody,
  GetFileContentParams,
  GetFileLinkParams,
  GetFilesParams,
  PresignRequest,
  PresignResponse,
  QuotaResponse,
  RestoreFileResponse,
  UploadMultipleFilesBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Admin/system_admin: all files. Regular user: own uploads only. By default, soft-deleted records are excluded (deleted_at==null). To include soft-deleted records, omit the filters parameter or use filters=deleted_at!=null.
 * @summary Get all files
 */
export const getFiles = (
    params?: GetFilesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<FileListResponse>(
      {url: `/api/v1/files`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetFilesQueryKey = (params?: GetFilesParams,) => {
    return [
    `/api/v1/files`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetFilesQueryOptions = <TData = Awaited<ReturnType<typeof getFiles>>, TError = ErrorResponse>(params?: GetFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFiles>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetFilesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getFiles>>> = ({ signal }) => getFiles(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getFiles>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetFilesQueryResult = NonNullable<Awaited<ReturnType<typeof getFiles>>>
export type GetFilesQueryError = ErrorResponse


export function useGetFiles<TData = Awaited<ReturnType<typeof getFiles>>, TError = ErrorResponse>(
 params: undefined |  GetFilesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFiles>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFiles>>,
          TError,
          Awaited<ReturnType<typeof getFiles>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFiles<TData = Awaited<ReturnType<typeof getFiles>>, TError = ErrorResponse>(
 params?: GetFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFiles>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFiles>>,
          TError,
          Awaited<ReturnType<typeof getFiles>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFiles<TData = Awaited<ReturnType<typeof getFiles>>, TError = ErrorResponse>(
 params?: GetFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFiles>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all files
 */

export function useGetFiles<TData = Awaited<ReturnType<typeof getFiles>>, TError = ErrorResponse>(
 params?: GetFilesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFiles>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetFilesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Upload a file
 */
export const uploadFile = (
    fileUploadBody: FileUploadBody,
 signal?: AbortSignal
) => {
      
      const formData = new FormData();
formData.append(`file`, fileUploadBody.file)
if(fileUploadBody.title !== undefined && fileUploadBody.title !== null) {
 formData.append(`title`, fileUploadBody.title)
 }
if(fileUploadBody.description !== undefined && fileUploadBody.description !== null) {
 formData.append(`description`, fileUploadBody.description)
 }
if(fileUploadBody.note !== undefined && fileUploadBody.note !== null) {
 formData.append(`note`, fileUploadBody.note)
 }
if(fileUploadBody.is_library !== undefined) {
 formData.append(`is_library`, fileUploadBody.is_library.toString())
 }

      return mainInstance<FileResponse>(
      {url: `/api/v1/files`, method: 'POST',
      headers: {'Content-Type': 'multipart/form-data', },
       data: formData, signal
    },
      );
    }
  


export const getUploadFileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof uploadFile>>, TError,{data: FileUploadBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof uploadFile>>, TError,{data: FileUploadBody}, TContext> => {

const mutationKey = ['uploadFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof uploadFile>>, {data: FileUploadBody}> = (props) => {
          const {data} = props ?? {};

          return  uploadFile(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UploadFileMutationResult = NonNullable<Awaited<ReturnType<typeof uploadFile>>>
    export type UploadFileMutationBody = FileUploadBody
    export type UploadFileMutationError = ErrorResponse

    /**
 * @summary Upload a file
 */
export const useUploadFile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof uploadFile>>, TError,{data: FileUploadBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof uploadFile>>,
        TError,
        {data: FileUploadBody},
        TContext
      > => {

      const mutationOptions = getUploadFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get file by ID
 */
export const getFileById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<FileResponse>(
      {url: `/api/v1/files/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetFileByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/files/${id}`
    ] as const;
    }

    
export const getGetFileByIdQueryOptions = <TData = Awaited<ReturnType<typeof getFileById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetFileByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getFileById>>> = ({ signal }) => getFileById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getFileById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetFileByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getFileById>>>
export type GetFileByIdQueryError = ErrorResponse


export function useGetFileById<TData = Awaited<ReturnType<typeof getFileById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileById>>,
          TError,
          Awaited<ReturnType<typeof getFileById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileById<TData = Awaited<ReturnType<typeof getFileById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileById>>,
          TError,
          Awaited<ReturnType<typeof getFileById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileById<TData = Awaited<ReturnType<typeof getFileById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get file by ID
 */

export function useGetFileById<TData = Awaited<ReturnType<typeof getFileById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetFileByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update file metadata (or replace file)
 */
export const updateFile = (
    id: string,
    fileMutateBody: FileMutateBody,
 ) => {
      
      
      return mainInstance<FileResponse>(
      {url: `/api/v1/files/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: fileMutateBody
    },
      );
    }
  


export const getUpdateFileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateFile>>, TError,{id: string;data: FileMutateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateFile>>, TError,{id: string;data: FileMutateBody}, TContext> => {

const mutationKey = ['updateFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateFile>>, {id: string;data: FileMutateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateFile(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateFileMutationResult = NonNullable<Awaited<ReturnType<typeof updateFile>>>
    export type UpdateFileMutationBody = FileMutateBody
    export type UpdateFileMutationError = ErrorResponse

    /**
 * @summary Update file metadata (or replace file)
 */
export const useUpdateFile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateFile>>, TError,{id: string;data: FileMutateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateFile>>,
        TError,
        {id: string;data: FileMutateBody},
        TContext
      > => {

      const mutationOptions = getUpdateFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete file
 */
export const deleteFile = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteFile200>(
      {url: `/api/v1/files/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteFileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteFile>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteFile>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteFile>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteFile(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteFileMutationResult = NonNullable<Awaited<ReturnType<typeof deleteFile>>>
    
    export type DeleteFileMutationError = ErrorResponse

    /**
 * @summary Delete file
 */
export const useDeleteFile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteFile>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteFile>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Upload up to 10 files at once. Each file undergoes magic-byte, MIME/extension, and virus scan validation.
 * @summary Upload multiple files
 */
export const uploadMultipleFiles = (
    uploadMultipleFilesBody: UploadMultipleFilesBody,
 signal?: AbortSignal
) => {
      
      const formData = new FormData();
uploadMultipleFilesBody.files.forEach(value => formData.append(`files`, value));
if(uploadMultipleFilesBody.title !== undefined) {
 formData.append(`title`, uploadMultipleFilesBody.title)
 }
if(uploadMultipleFilesBody.description !== undefined) {
 formData.append(`description`, uploadMultipleFilesBody.description)
 }
if(uploadMultipleFilesBody.note !== undefined) {
 formData.append(`note`, uploadMultipleFilesBody.note)
 }
if(uploadMultipleFilesBody.is_library !== undefined) {
 formData.append(`is_library`, uploadMultipleFilesBody.is_library.toString())
 }

      return mainInstance<FileArrayResponse>(
      {url: `/api/v1/files/upload-multiple`, method: 'POST',
      headers: {'Content-Type': 'multipart/form-data', },
       data: formData, signal
    },
      );
    }
  


export const getUploadMultipleFilesMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof uploadMultipleFiles>>, TError,{data: UploadMultipleFilesBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof uploadMultipleFiles>>, TError,{data: UploadMultipleFilesBody}, TContext> => {

const mutationKey = ['uploadMultipleFiles'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof uploadMultipleFiles>>, {data: UploadMultipleFilesBody}> = (props) => {
          const {data} = props ?? {};

          return  uploadMultipleFiles(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UploadMultipleFilesMutationResult = NonNullable<Awaited<ReturnType<typeof uploadMultipleFiles>>>
    export type UploadMultipleFilesMutationBody = UploadMultipleFilesBody
    export type UploadMultipleFilesMutationError = ErrorResponse

    /**
 * @summary Upload multiple files
 */
export const useUploadMultipleFiles = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof uploadMultipleFiles>>, TError,{data: UploadMultipleFilesBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof uploadMultipleFiles>>,
        TError,
        {data: UploadMultipleFilesBody},
        TContext
      > => {

      const mutationOptions = getUploadMultipleFilesMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Get storage quota and usage breakdown for the current user
 * @summary Get storage quota
 */
export const getFileQuota = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<QuotaResponse>(
      {url: `/api/v1/files/quota`, method: 'GET', signal
    },
      );
    }
  



export const getGetFileQuotaQueryKey = () => {
    return [
    `/api/v1/files/quota`
    ] as const;
    }

    
export const getGetFileQuotaQueryOptions = <TData = Awaited<ReturnType<typeof getFileQuota>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileQuota>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetFileQuotaQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getFileQuota>>> = ({ signal }) => getFileQuota(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getFileQuota>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetFileQuotaQueryResult = NonNullable<Awaited<ReturnType<typeof getFileQuota>>>
export type GetFileQuotaQueryError = ErrorResponse


export function useGetFileQuota<TData = Awaited<ReturnType<typeof getFileQuota>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileQuota>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileQuota>>,
          TError,
          Awaited<ReturnType<typeof getFileQuota>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileQuota<TData = Awaited<ReturnType<typeof getFileQuota>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileQuota>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileQuota>>,
          TError,
          Awaited<ReturnType<typeof getFileQuota>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileQuota<TData = Awaited<ReturnType<typeof getFileQuota>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileQuota>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get storage quota
 */

export function useGetFileQuota<TData = Awaited<ReturnType<typeof getFileQuota>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileQuota>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetFileQuotaQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Get a presigned URL for direct MinIO upload (MinIO only)
 * @summary Get presigned upload URL
 */
export const presignFileUpload = (
    presignRequest: PresignRequest,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PresignResponse>(
      {url: `/api/v1/files/presign`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: presignRequest, signal
    },
      );
    }
  


export const getPresignFileUploadMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof presignFileUpload>>, TError,{data: PresignRequest}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof presignFileUpload>>, TError,{data: PresignRequest}, TContext> => {

const mutationKey = ['presignFileUpload'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof presignFileUpload>>, {data: PresignRequest}> = (props) => {
          const {data} = props ?? {};

          return  presignFileUpload(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type PresignFileUploadMutationResult = NonNullable<Awaited<ReturnType<typeof presignFileUpload>>>
    export type PresignFileUploadMutationBody = PresignRequest
    export type PresignFileUploadMutationError = ErrorResponse

    /**
 * @summary Get presigned upload URL
 */
export const usePresignFileUpload = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof presignFileUpload>>, TError,{data: PresignRequest}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof presignFileUpload>>,
        TError,
        {data: PresignRequest},
        TContext
      > => {

      const mutationOptions = getPresignFileUploadMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Confirm a direct MinIO upload and save metadata
 * @summary Confirm direct upload
 */
export const confirmFileUpload = (
    confirmFileRequest: ConfirmFileRequest,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ConfirmFileUpload200>(
      {url: `/api/v1/files/confirm`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: confirmFileRequest, signal
    },
      );
    }
  


export const getConfirmFileUploadMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmFileUpload>>, TError,{data: ConfirmFileRequest}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof confirmFileUpload>>, TError,{data: ConfirmFileRequest}, TContext> => {

const mutationKey = ['confirmFileUpload'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof confirmFileUpload>>, {data: ConfirmFileRequest}> = (props) => {
          const {data} = props ?? {};

          return  confirmFileUpload(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ConfirmFileUploadMutationResult = NonNullable<Awaited<ReturnType<typeof confirmFileUpload>>>
    export type ConfirmFileUploadMutationBody = ConfirmFileRequest
    export type ConfirmFileUploadMutationError = ErrorResponse

    /**
 * @summary Confirm direct upload
 */
export const useConfirmFileUpload = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmFileUpload>>, TError,{data: ConfirmFileRequest}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof confirmFileUpload>>,
        TError,
        {data: ConfirmFileRequest},
        TContext
      > => {

      const mutationOptions = getConfirmFileUploadMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Stream the file directly or redirect to a signed URL for cloud storage. Use mode=view for preview (inline) or mode=download for download (attachment)
 * @summary Get file content (view or download)
 */
export const getFileContent = (
    id: string,
    params?: GetFileContentParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<string>(
      {url: `/api/v1/files/${id}/content`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetFileContentQueryKey = (id?: string,
    params?: GetFileContentParams,) => {
    return [
    `/api/v1/files/${id}/content`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetFileContentQueryOptions = <TData = Awaited<ReturnType<typeof getFileContent>>, TError = void | ErrorResponse>(id: string,
    params?: GetFileContentParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileContent>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetFileContentQueryKey(id,params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getFileContent>>> = ({ signal }) => getFileContent(id,params, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getFileContent>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetFileContentQueryResult = NonNullable<Awaited<ReturnType<typeof getFileContent>>>
export type GetFileContentQueryError = void | ErrorResponse


export function useGetFileContent<TData = Awaited<ReturnType<typeof getFileContent>>, TError = void | ErrorResponse>(
 id: string,
    params: undefined |  GetFileContentParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileContent>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileContent>>,
          TError,
          Awaited<ReturnType<typeof getFileContent>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileContent<TData = Awaited<ReturnType<typeof getFileContent>>, TError = void | ErrorResponse>(
 id: string,
    params?: GetFileContentParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileContent>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileContent>>,
          TError,
          Awaited<ReturnType<typeof getFileContent>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileContent<TData = Awaited<ReturnType<typeof getFileContent>>, TError = void | ErrorResponse>(
 id: string,
    params?: GetFileContentParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileContent>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get file content (view or download)
 */

export function useGetFileContent<TData = Awaited<ReturnType<typeof getFileContent>>, TError = void | ErrorResponse>(
 id: string,
    params?: GetFileContentParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileContent>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetFileContentQueryOptions(id,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Generate a signed URL for file access. Use mode=view for preview (inline) or mode=download for download (attachment)
 * @summary Get file link (view or download)
 */
export const getFileLink = (
    id: string,
    params?: GetFileLinkParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<FileLinkResponse>(
      {url: `/api/v1/files/${id}/link`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetFileLinkQueryKey = (id?: string,
    params?: GetFileLinkParams,) => {
    return [
    `/api/v1/files/${id}/link`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetFileLinkQueryOptions = <TData = Awaited<ReturnType<typeof getFileLink>>, TError = ErrorResponse>(id: string,
    params?: GetFileLinkParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileLink>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetFileLinkQueryKey(id,params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getFileLink>>> = ({ signal }) => getFileLink(id,params, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getFileLink>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetFileLinkQueryResult = NonNullable<Awaited<ReturnType<typeof getFileLink>>>
export type GetFileLinkQueryError = ErrorResponse


export function useGetFileLink<TData = Awaited<ReturnType<typeof getFileLink>>, TError = ErrorResponse>(
 id: string,
    params: undefined |  GetFileLinkParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileLink>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileLink>>,
          TError,
          Awaited<ReturnType<typeof getFileLink>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileLink<TData = Awaited<ReturnType<typeof getFileLink>>, TError = ErrorResponse>(
 id: string,
    params?: GetFileLinkParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileLink>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getFileLink>>,
          TError,
          Awaited<ReturnType<typeof getFileLink>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetFileLink<TData = Awaited<ReturnType<typeof getFileLink>>, TError = ErrorResponse>(
 id: string,
    params?: GetFileLinkParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileLink>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get file link (view or download)
 */

export function useGetFileLink<TData = Awaited<ReturnType<typeof getFileLink>>, TError = ErrorResponse>(
 id: string,
    params?: GetFileLinkParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getFileLink>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetFileLinkQueryOptions(id,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Restores a soft-deleted file by setting is_deleted = false. The physical file must still exist on disk/storage for it to be usable.
 * @summary Restore a soft-deleted file
 */
export const restoreFile = (
    id: string,
 ) => {
      
      
      return mainInstance<RestoreFileResponse>(
      {url: `/api/v1/files/${id}/restore`, method: 'PUT'
    },
      );
    }
  


export const getRestoreFileMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreFile>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof restoreFile>>, TError,{id: string}, TContext> => {

const mutationKey = ['restoreFile'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof restoreFile>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  restoreFile(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RestoreFileMutationResult = NonNullable<Awaited<ReturnType<typeof restoreFile>>>
    
    export type RestoreFileMutationError = ErrorResponse

    /**
 * @summary Restore a soft-deleted file
 */
export const useRestoreFile = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreFile>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof restoreFile>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getRestoreFileMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Generate file links for up to 100 file IDs in a single request. Use mode=view for preview (inline) or mode=download for download (attachment)
 * @summary Batch get file links
 */
export const batchLink = (
    batchLinkRequest: BatchLinkRequest,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BatchLinkResponse>(
      {url: `/api/v1/files/batch-link`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: batchLinkRequest, signal
    },
      );
    }
  


export const getBatchLinkMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof batchLink>>, TError,{data: BatchLinkRequest}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof batchLink>>, TError,{data: BatchLinkRequest}, TContext> => {

const mutationKey = ['batchLink'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof batchLink>>, {data: BatchLinkRequest}> = (props) => {
          const {data} = props ?? {};

          return  batchLink(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type BatchLinkMutationResult = NonNullable<Awaited<ReturnType<typeof batchLink>>>
    export type BatchLinkMutationBody = BatchLinkRequest
    export type BatchLinkMutationError = ErrorResponse

    /**
 * @summary Batch get file links
 */
export const useBatchLink = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof batchLink>>, TError,{data: BatchLinkRequest}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof batchLink>>,
        TError,
        {data: BatchLinkRequest},
        TContext
      > => {

      const mutationOptions = getBatchLinkMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    