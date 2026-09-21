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
  AddResidentDocuments200,
  CreateResidentDocumentsFromToken200,
  DeleteResident200,
  ExportResidentsParams,
  ForceDeleteResident200,
  GetResidentDocumentsParams,
  GetResidentsParams,
  ImportResidentsExcel200,
  ImportResidentsExcelBody,
  RemoveResidentBedsBody,
  ResidentAddBedsBody,
  ResidentCreateBody,
  ResidentDocumentBatchCreateBody,
  ResidentDocumentUpdateBody,
  ResidentListResponse,
  ResidentResponse,
  ResidentUpdateBedsBody,
  ResidentUpdateBody,
  ResidentWithResidenceAndDocumentsResponse,
  ResidentWithResidenceResponse,
  RestoreResident200,
  RestoreResidentParams,
  RoommateListResponse,
  UpdateResidentDocumentAdmin200
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Returns residents with their current residence location (building, apartment, room, bed), move-in date, and latest roommate_request_id. Resident response status may be active, inactive, pending, or moved_out. By default, soft-deleted records are excluded (deleted_at==null). To include soft-deleted records, omit the filters parameter or use filters=deleted_at!=null.
 * @summary Get all residents with residence info
 */
export const getResidents = (
    params?: GetResidentsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentListResponse>(
      {url: `/api/v1/residents`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetResidentsQueryKey = (params?: GetResidentsParams,) => {
    return [
    `/api/v1/residents`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetResidentsQueryOptions = <TData = Awaited<ReturnType<typeof getResidents>>, TError = void>(params?: GetResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidentsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidents>>> = ({ signal }) => getResidents(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidentsQueryResult = NonNullable<Awaited<ReturnType<typeof getResidents>>>
export type GetResidentsQueryError = void


export function useGetResidents<TData = Awaited<ReturnType<typeof getResidents>>, TError = void>(
 params: undefined |  GetResidentsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidents>>,
          TError,
          Awaited<ReturnType<typeof getResidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidents<TData = Awaited<ReturnType<typeof getResidents>>, TError = void>(
 params?: GetResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidents>>,
          TError,
          Awaited<ReturnType<typeof getResidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidents<TData = Awaited<ReturnType<typeof getResidents>>, TError = void>(
 params?: GetResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all residents with residence info
 */

export function useGetResidents<TData = Awaited<ReturnType<typeof getResidents>>, TError = void>(
 params?: GetResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidents>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidentsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create resident
 */
export const createResident = (
    residentCreateBody: ResidentCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentResponse>(
      {url: `/api/v1/residents`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residentCreateBody, signal
    },
      );
    }
  


export const getCreateResidentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResident>>, TError,{data: ResidentCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createResident>>, TError,{data: ResidentCreateBody}, TContext> => {

const mutationKey = ['createResident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createResident>>, {data: ResidentCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createResident(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateResidentMutationResult = NonNullable<Awaited<ReturnType<typeof createResident>>>
    export type CreateResidentMutationBody = ResidentCreateBody
    export type CreateResidentMutationError = void

    /**
 * @summary Create resident
 */
export const useCreateResident = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResident>>, TError,{data: ResidentCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createResident>>,
        TError,
        {data: ResidentCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateResidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Import residents from Excel file
 */
export const importResidentsExcel = (
    importResidentsExcelBody: ImportResidentsExcelBody,
 signal?: AbortSignal
) => {
      
      const formData = new FormData();
formData.append(`file`, importResidentsExcelBody.file)

      return mainInstance<ImportResidentsExcel200>(
      {url: `/api/v1/residents/import`, method: 'POST',
      headers: {'Content-Type': 'multipart/form-data', },
       data: formData, signal
    },
      );
    }
  


export const getImportResidentsExcelMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof importResidentsExcel>>, TError,{data: ImportResidentsExcelBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof importResidentsExcel>>, TError,{data: ImportResidentsExcelBody}, TContext> => {

const mutationKey = ['importResidentsExcel'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof importResidentsExcel>>, {data: ImportResidentsExcelBody}> = (props) => {
          const {data} = props ?? {};

          return  importResidentsExcel(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ImportResidentsExcelMutationResult = NonNullable<Awaited<ReturnType<typeof importResidentsExcel>>>
    export type ImportResidentsExcelMutationBody = ImportResidentsExcelBody
    export type ImportResidentsExcelMutationError = void

    /**
 * @summary Import residents from Excel file
 */
export const useImportResidentsExcel = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof importResidentsExcel>>, TError,{data: ImportResidentsExcelBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof importResidentsExcel>>,
        TError,
        {data: ImportResidentsExcelBody},
        TContext
      > => {

      const mutationOptions = getImportResidentsExcelMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Download Excel template for resident import
 */
export const downloadResidentImportTemplate = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<string>(
      {url: `/api/v1/residents/import/template`, method: 'GET', signal
    },
      );
    }
  



export const getDownloadResidentImportTemplateQueryKey = () => {
    return [
    `/api/v1/residents/import/template`
    ] as const;
    }

    
export const getDownloadResidentImportTemplateQueryOptions = <TData = Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError = void>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getDownloadResidentImportTemplateQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof downloadResidentImportTemplate>>> = ({ signal }) => downloadResidentImportTemplate(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type DownloadResidentImportTemplateQueryResult = NonNullable<Awaited<ReturnType<typeof downloadResidentImportTemplate>>>
export type DownloadResidentImportTemplateQueryError = void


export function useDownloadResidentImportTemplate<TData = Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError = void>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof downloadResidentImportTemplate>>,
          TError,
          Awaited<ReturnType<typeof downloadResidentImportTemplate>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useDownloadResidentImportTemplate<TData = Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError = void>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof downloadResidentImportTemplate>>,
          TError,
          Awaited<ReturnType<typeof downloadResidentImportTemplate>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useDownloadResidentImportTemplate<TData = Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError = void>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Download Excel template for resident import
 */

export function useDownloadResidentImportTemplate<TData = Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError = void>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof downloadResidentImportTemplate>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getDownloadResidentImportTemplateQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Exports all residents matching the filters. Residence-record status supports not_registered, in_progress, returned, registered, expiring_soon, expired, pending_deletion, and deleted.
 * @summary Export residents list to Excel file
 */
export const exportResidents = (
    params?: ExportResidentsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<string>(
      {url: `/api/v1/residents/export`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getExportResidentsQueryKey = (params?: ExportResidentsParams,) => {
    return [
    `/api/v1/residents/export`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getExportResidentsQueryOptions = <TData = Awaited<ReturnType<typeof exportResidents>>, TError = void>(params?: ExportResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportResidents>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getExportResidentsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof exportResidents>>> = ({ signal }) => exportResidents(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof exportResidents>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ExportResidentsQueryResult = NonNullable<Awaited<ReturnType<typeof exportResidents>>>
export type ExportResidentsQueryError = void


export function useExportResidents<TData = Awaited<ReturnType<typeof exportResidents>>, TError = void>(
 params: undefined |  ExportResidentsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportResidents>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof exportResidents>>,
          TError,
          Awaited<ReturnType<typeof exportResidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useExportResidents<TData = Awaited<ReturnType<typeof exportResidents>>, TError = void>(
 params?: ExportResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportResidents>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof exportResidents>>,
          TError,
          Awaited<ReturnType<typeof exportResidents>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useExportResidents<TData = Awaited<ReturnType<typeof exportResidents>>, TError = void>(
 params?: ExportResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportResidents>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Export residents list to Excel file
 */

export function useExportResidents<TData = Awaited<ReturnType<typeof exportResidents>>, TError = void>(
 params?: ExportResidentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportResidents>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getExportResidentsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Returns resident details with current residence locations, residence record, uploaded documents, and the latest roommate_request_id.
 * @summary Get resident by ID with residences and documents
 */
export const getResidentById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentWithResidenceAndDocumentsResponse>(
      {url: `/api/v1/residents/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetResidentByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/residents/${id}`
    ] as const;
    }

    
export const getGetResidentByIdQueryOptions = <TData = Awaited<ReturnType<typeof getResidentById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidentByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidentById>>> = ({ signal }) => getResidentById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidentByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getResidentById>>>
export type GetResidentByIdQueryError = void


export function useGetResidentById<TData = Awaited<ReturnType<typeof getResidentById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentById>>,
          TError,
          Awaited<ReturnType<typeof getResidentById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentById<TData = Awaited<ReturnType<typeof getResidentById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentById>>,
          TError,
          Awaited<ReturnType<typeof getResidentById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentById<TData = Awaited<ReturnType<typeof getResidentById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get resident by ID with residences and documents
 */

export function useGetResidentById<TData = Awaited<ReturnType<typeof getResidentById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidentByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update resident
 */
export const updateResident = (
    id: string,
    residentUpdateBody: ResidentUpdateBody,
 ) => {
      
      
      return mainInstance<ResidentWithResidenceResponse>(
      {url: `/api/v1/residents/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: residentUpdateBody
    },
      );
    }
  


export const getUpdateResidentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResident>>, TError,{id: string;data: ResidentUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateResident>>, TError,{id: string;data: ResidentUpdateBody}, TContext> => {

const mutationKey = ['updateResident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateResident>>, {id: string;data: ResidentUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateResident(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateResidentMutationResult = NonNullable<Awaited<ReturnType<typeof updateResident>>>
    export type UpdateResidentMutationBody = ResidentUpdateBody
    export type UpdateResidentMutationError = void

    /**
 * @summary Update resident
 */
export const useUpdateResident = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResident>>, TError,{id: string;data: ResidentUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateResident>>,
        TError,
        {id: string;data: ResidentUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateResidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Soft deletes resident by setting deleted_at timestamp. Use status field to deactivate instead.
 * @summary Delete resident (soft delete)
 */
export const deleteResident = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteResident200>(
      {url: `/api/v1/residents/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteResidentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteResident>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteResident>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteResident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteResident>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteResident(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteResidentMutationResult = NonNullable<Awaited<ReturnType<typeof deleteResident>>>
    
    export type DeleteResidentMutationError = void

    /**
 * @summary Delete resident (soft delete)
 */
export const useDeleteResident = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteResident>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteResident>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteResidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Update a resident document by document_id
 */
export const updateResidentDocumentAdmin = (
    documentId: string,
    residentDocumentUpdateBody: ResidentDocumentUpdateBody,
 ) => {
      
      
      return mainInstance<UpdateResidentDocumentAdmin200>(
      {url: `/api/v1/resident-documents/${documentId}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: residentDocumentUpdateBody
    },
      );
    }
  


export const getUpdateResidentDocumentAdminMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidentDocumentAdmin>>, TError,{documentId: string;data: ResidentDocumentUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateResidentDocumentAdmin>>, TError,{documentId: string;data: ResidentDocumentUpdateBody}, TContext> => {

const mutationKey = ['updateResidentDocumentAdmin'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateResidentDocumentAdmin>>, {documentId: string;data: ResidentDocumentUpdateBody}> = (props) => {
          const {documentId,data} = props ?? {};

          return  updateResidentDocumentAdmin(documentId,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateResidentDocumentAdminMutationResult = NonNullable<Awaited<ReturnType<typeof updateResidentDocumentAdmin>>>
    export type UpdateResidentDocumentAdminMutationBody = ResidentDocumentUpdateBody
    export type UpdateResidentDocumentAdminMutationError = void

    /**
 * @summary Update a resident document by document_id
 */
export const useUpdateResidentDocumentAdmin = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidentDocumentAdmin>>, TError,{documentId: string;data: ResidentDocumentUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateResidentDocumentAdmin>>,
        TError,
        {documentId: string;data: ResidentDocumentUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateResidentDocumentAdminMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Restores a soft-deleted resident by setting deleted_at = null. Use force=true to bypass unique constraint checks.
 * @summary Restore a soft-deleted resident
 */
export const restoreResident = (
    id: string,
    params?: RestoreResidentParams,
 ) => {
      
      
      return mainInstance<RestoreResident200>(
      {url: `/api/v1/residents/${id}/restore`, method: 'PUT',
        params
    },
      );
    }
  


export const getRestoreResidentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreResident>>, TError,{id: string;params?: RestoreResidentParams}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof restoreResident>>, TError,{id: string;params?: RestoreResidentParams}, TContext> => {

const mutationKey = ['restoreResident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof restoreResident>>, {id: string;params?: RestoreResidentParams}> = (props) => {
          const {id,params} = props ?? {};

          return  restoreResident(id,params,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RestoreResidentMutationResult = NonNullable<Awaited<ReturnType<typeof restoreResident>>>
    
    export type RestoreResidentMutationError = void

    /**
 * @summary Restore a soft-deleted resident
 */
export const useRestoreResident = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreResident>>, TError,{id: string;params?: RestoreResidentParams}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof restoreResident>>,
        TError,
        {id: string;params?: RestoreResidentParams},
        TContext
      > => {

      const mutationOptions = getRestoreResidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Permanently deletes a resident from the database. Cannot be undone.
 * @summary Permanently delete a resident
 */
export const forceDeleteResident = (
    id: string,
 ) => {
      
      
      return mainInstance<ForceDeleteResident200>(
      {url: `/api/v1/residents/${id}/force`, method: 'DELETE'
    },
      );
    }
  


export const getForceDeleteResidentMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteResident>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof forceDeleteResident>>, TError,{id: string}, TContext> => {

const mutationKey = ['forceDeleteResident'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof forceDeleteResident>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  forceDeleteResident(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ForceDeleteResidentMutationResult = NonNullable<Awaited<ReturnType<typeof forceDeleteResident>>>
    
    export type ForceDeleteResidentMutationError = void

    /**
 * @summary Permanently delete a resident
 */
export const useForceDeleteResident = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteResident>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof forceDeleteResident>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getForceDeleteResidentMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get all documents for a resident
 */
export const getResidentDocuments = (
    id: string,
    params?: GetResidentDocumentsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentListResponse>(
      {url: `/api/v1/residents/${id}/documents`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetResidentDocumentsQueryKey = (id?: string,
    params?: GetResidentDocumentsParams,) => {
    return [
    `/api/v1/residents/${id}/documents`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetResidentDocumentsQueryOptions = <TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = void>(id: string,
    params?: GetResidentDocumentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidentDocumentsQueryKey(id,params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidentDocuments>>> = ({ signal }) => getResidentDocuments(id,params, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidentDocumentsQueryResult = NonNullable<Awaited<ReturnType<typeof getResidentDocuments>>>
export type GetResidentDocumentsQueryError = void


export function useGetResidentDocuments<TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = void>(
 id: string,
    params: undefined |  GetResidentDocumentsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentDocuments>>,
          TError,
          Awaited<ReturnType<typeof getResidentDocuments>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentDocuments<TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = void>(
 id: string,
    params?: GetResidentDocumentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentDocuments>>,
          TError,
          Awaited<ReturnType<typeof getResidentDocuments>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentDocuments<TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = void>(
 id: string,
    params?: GetResidentDocumentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all documents for a resident
 */

export function useGetResidentDocuments<TData = Awaited<ReturnType<typeof getResidentDocuments>>, TError = void>(
 id: string,
    params?: GetResidentDocumentsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentDocuments>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidentDocumentsQueryOptions(id,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Add one or multiple documents in array format. Send as an array of document objects.
 * @summary Add multiple documents to a resident
 */
export const addResidentDocuments = (
    id: string,
    residentDocumentBatchCreateBody: ResidentDocumentBatchCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AddResidentDocuments200>(
      {url: `/api/v1/residents/${id}/documents`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residentDocumentBatchCreateBody, signal
    },
      );
    }
  


export const getAddResidentDocumentsMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addResidentDocuments>>, TError,{id: string;data: ResidentDocumentBatchCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof addResidentDocuments>>, TError,{id: string;data: ResidentDocumentBatchCreateBody}, TContext> => {

const mutationKey = ['addResidentDocuments'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof addResidentDocuments>>, {id: string;data: ResidentDocumentBatchCreateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  addResidentDocuments(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type AddResidentDocumentsMutationResult = NonNullable<Awaited<ReturnType<typeof addResidentDocuments>>>
    export type AddResidentDocumentsMutationBody = ResidentDocumentBatchCreateBody
    export type AddResidentDocumentsMutationError = void

    /**
 * @summary Add multiple documents to a resident
 */
export const useAddResidentDocuments = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addResidentDocuments>>, TError,{id: string;data: ResidentDocumentBatchCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof addResidentDocuments>>,
        TError,
        {id: string;data: ResidentDocumentBatchCreateBody},
        TContext
      > => {

      const mutationOptions = getAddResidentDocumentsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Create resident documents using resident_id from token for users
 */
export const createResidentDocumentsFromToken = (
    residentDocumentBatchCreateBody: ResidentDocumentBatchCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<CreateResidentDocumentsFromToken200>(
      {url: `/api/v1/resident-documents`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residentDocumentBatchCreateBody, signal
    },
      );
    }
  


export const getCreateResidentDocumentsFromTokenMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResidentDocumentsFromToken>>, TError,{data: ResidentDocumentBatchCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createResidentDocumentsFromToken>>, TError,{data: ResidentDocumentBatchCreateBody}, TContext> => {

const mutationKey = ['createResidentDocumentsFromToken'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createResidentDocumentsFromToken>>, {data: ResidentDocumentBatchCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createResidentDocumentsFromToken(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateResidentDocumentsFromTokenMutationResult = NonNullable<Awaited<ReturnType<typeof createResidentDocumentsFromToken>>>
    export type CreateResidentDocumentsFromTokenMutationBody = ResidentDocumentBatchCreateBody
    export type CreateResidentDocumentsFromTokenMutationError = void

    /**
 * @summary Create resident documents using resident_id from token for users
 */
export const useCreateResidentDocumentsFromToken = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createResidentDocumentsFromToken>>, TError,{data: ResidentDocumentBatchCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createResidentDocumentsFromToken>>,
        TError,
        {data: ResidentDocumentBatchCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateResidentDocumentsFromTokenMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Returns list of residents in the same room with their phone numbers and bed information
 * @summary Get roommates of a resident
 */
export const getResidentRoommates = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoommateListResponse>(
      {url: `/api/v1/residents/${id}/roommates`, method: 'GET', signal
    },
      );
    }
  



export const getGetResidentRoommatesQueryKey = (id?: string,) => {
    return [
    `/api/v1/residents/${id}/roommates`
    ] as const;
    }

    
export const getGetResidentRoommatesQueryOptions = <TData = Awaited<ReturnType<typeof getResidentRoommates>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommates>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetResidentRoommatesQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getResidentRoommates>>> = ({ signal }) => getResidentRoommates(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommates>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetResidentRoommatesQueryResult = NonNullable<Awaited<ReturnType<typeof getResidentRoommates>>>
export type GetResidentRoommatesQueryError = void


export function useGetResidentRoommates<TData = Awaited<ReturnType<typeof getResidentRoommates>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommates>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentRoommates>>,
          TError,
          Awaited<ReturnType<typeof getResidentRoommates>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentRoommates<TData = Awaited<ReturnType<typeof getResidentRoommates>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommates>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getResidentRoommates>>,
          TError,
          Awaited<ReturnType<typeof getResidentRoommates>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetResidentRoommates<TData = Awaited<ReturnType<typeof getResidentRoommates>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommates>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get roommates of a resident
 */

export function useGetResidentRoommates<TData = Awaited<ReturnType<typeof getResidentRoommates>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getResidentRoommates>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetResidentRoommatesQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Adds one or multiple beds to a resident with optional move-in date and stay type
 * @summary Add beds to a resident
 */
export const addResidentBeds = (
    id: string,
    residentAddBedsBody: ResidentAddBedsBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<ResidentWithResidenceResponse>(
      {url: `/api/v1/residents/${id}/beds`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: residentAddBedsBody, signal
    },
      );
    }
  


export const getAddResidentBedsMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addResidentBeds>>, TError,{id: string;data: ResidentAddBedsBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof addResidentBeds>>, TError,{id: string;data: ResidentAddBedsBody}, TContext> => {

const mutationKey = ['addResidentBeds'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof addResidentBeds>>, {id: string;data: ResidentAddBedsBody}> = (props) => {
          const {id,data} = props ?? {};

          return  addResidentBeds(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type AddResidentBedsMutationResult = NonNullable<Awaited<ReturnType<typeof addResidentBeds>>>
    export type AddResidentBedsMutationBody = ResidentAddBedsBody
    export type AddResidentBedsMutationError = void

    /**
 * @summary Add beds to a resident
 */
export const useAddResidentBeds = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addResidentBeds>>, TError,{id: string;data: ResidentAddBedsBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof addResidentBeds>>,
        TError,
        {id: string;data: ResidentAddBedsBody},
        TContext
      > => {

      const mutationOptions = getAddResidentBedsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Updates the list of beds for a resident. Beds not in the new list will be marked as moved out, and new beds will be added.
 * @summary Update beds for a resident
 */
export const updateResidentBeds = (
    id: string,
    residentUpdateBedsBody: ResidentUpdateBedsBody,
 ) => {
      
      
      return mainInstance<ResidentWithResidenceResponse>(
      {url: `/api/v1/residents/${id}/beds`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: residentUpdateBedsBody
    },
      );
    }
  


export const getUpdateResidentBedsMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidentBeds>>, TError,{id: string;data: ResidentUpdateBedsBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateResidentBeds>>, TError,{id: string;data: ResidentUpdateBedsBody}, TContext> => {

const mutationKey = ['updateResidentBeds'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateResidentBeds>>, {id: string;data: ResidentUpdateBedsBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateResidentBeds(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateResidentBedsMutationResult = NonNullable<Awaited<ReturnType<typeof updateResidentBeds>>>
    export type UpdateResidentBedsMutationBody = ResidentUpdateBedsBody
    export type UpdateResidentBedsMutationError = void

    /**
 * @summary Update beds for a resident
 */
export const useUpdateResidentBeds = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateResidentBeds>>, TError,{id: string;data: ResidentUpdateBedsBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateResidentBeds>>,
        TError,
        {id: string;data: ResidentUpdateBedsBody},
        TContext
      > => {

      const mutationOptions = getUpdateResidentBedsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Removes one or multiple beds from a resident with optional move-out date, reason and notes
 * @summary Remove beds from a resident
 */
export const removeResidentBeds = (
    id: string,
    removeResidentBedsBody: RemoveResidentBedsBody,
 ) => {
      
      
      return mainInstance<ResidentWithResidenceResponse>(
      {url: `/api/v1/residents/${id}/beds`, method: 'DELETE',
      headers: {'Content-Type': 'application/json', },
      data: removeResidentBedsBody
    },
      );
    }
  


export const getRemoveResidentBedsMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof removeResidentBeds>>, TError,{id: string;data: RemoveResidentBedsBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof removeResidentBeds>>, TError,{id: string;data: RemoveResidentBedsBody}, TContext> => {

const mutationKey = ['removeResidentBeds'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof removeResidentBeds>>, {id: string;data: RemoveResidentBedsBody}> = (props) => {
          const {id,data} = props ?? {};

          return  removeResidentBeds(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RemoveResidentBedsMutationResult = NonNullable<Awaited<ReturnType<typeof removeResidentBeds>>>
    export type RemoveResidentBedsMutationBody = RemoveResidentBedsBody
    export type RemoveResidentBedsMutationError = void

    /**
 * @summary Remove beds from a resident
 */
export const useRemoveResidentBeds = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof removeResidentBeds>>, TError,{id: string;data: RemoveResidentBedsBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof removeResidentBeds>>,
        TError,
        {id: string;data: RemoveResidentBedsBody},
        TContext
      > => {

      const mutationOptions = getRemoveResidentBedsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    