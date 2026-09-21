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
  AuditExportResponse,
  AuditLogByIdResponse,
  AuditLogListResponse,
  DeadLetterListResponse,
  DeadLetterReplayResponse,
  EntityChangeHistoryResponse,
  ExportAuditLogsToCsvParams,
  GetAuditDeadLettersParams,
  GetAuditLogsParams,
  GetEntityChangeHistoryParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Retrieve system audit logs with optional filters for pagination and search.

**Available filters:**
- `actor_id==<uuid>` - Filter by actor (user) who performed the action
- `module==<string>` - Filter by module/feature area (e.g., CRM, RESIDENT, AUTH)
- `action==<string>` - Filter by specific action (e.g., CREATE_RESIDENT, DELETE_RESIDENT)
- `severity==LOW|MEDIUM|HIGH|CRITICAL` - Filter by severity level
- `created_at>=<datetime>` - Filter logs created after this date
- `created_at<=<datetime>` - Filter logs created before this date
- `description==<string>` - Filter by description text

**Examples:**
- `filters=actor_id==123e4567-e89b-12d3-a456-426614174000`
- `filters=module==CRM,action==CREATE_RESIDENT`
- `filters=severity==HIGH,created_at>=2024-01-01T00:00:00Z,created_at<=2024-12-31T23:59:59Z`

**Note:** Use comma (,) to separate multiple filter conditions (AND logic). Use pipe (|) for OR logic.

Visit https://www.npmjs.com/package/sequelize-api-paginate for full filter syntax.
 * @summary Query system audit logs
 */
export const getAuditLogs = (
    params?: GetAuditLogsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AuditLogListResponse>(
      {url: `/api/v1/audit-logs`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetAuditLogsQueryKey = (params?: GetAuditLogsParams,) => {
    return [
    `/api/v1/audit-logs`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetAuditLogsQueryOptions = <TData = Awaited<ReturnType<typeof getAuditLogs>>, TError = void>(params?: GetAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogs>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAuditLogsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAuditLogs>>> = ({ signal }) => getAuditLogs(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAuditLogs>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAuditLogsQueryResult = NonNullable<Awaited<ReturnType<typeof getAuditLogs>>>
export type GetAuditLogsQueryError = void


export function useGetAuditLogs<TData = Awaited<ReturnType<typeof getAuditLogs>>, TError = void>(
 params: undefined |  GetAuditLogsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogs>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuditLogs>>,
          TError,
          Awaited<ReturnType<typeof getAuditLogs>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuditLogs<TData = Awaited<ReturnType<typeof getAuditLogs>>, TError = void>(
 params?: GetAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogs>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuditLogs>>,
          TError,
          Awaited<ReturnType<typeof getAuditLogs>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuditLogs<TData = Awaited<ReturnType<typeof getAuditLogs>>, TError = void>(
 params?: GetAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogs>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Query system audit logs
 */

export function useGetAuditLogs<TData = Awaited<ReturnType<typeof getAuditLogs>>, TError = void>(
 params?: GetAuditLogsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogs>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAuditLogsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Retrieve all audit logs associated with a specific batch ID (for bulk operations)
 * @summary Get audit logs by batch ID
 */
export const getAuditLogsByBatchId = (
    batchId: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AuditLogByIdResponse>(
      {url: `/api/v1/audit-logs/by-batch/${batchId}`, method: 'GET', signal
    },
      );
    }
  



export const getGetAuditLogsByBatchIdQueryKey = (batchId?: string,) => {
    return [
    `/api/v1/audit-logs/by-batch/${batchId}`
    ] as const;
    }

    
export const getGetAuditLogsByBatchIdQueryOptions = <TData = Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError = void>(batchId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAuditLogsByBatchIdQueryKey(batchId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAuditLogsByBatchId>>> = ({ signal }) => getAuditLogsByBatchId(batchId, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(batchId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAuditLogsByBatchIdQueryResult = NonNullable<Awaited<ReturnType<typeof getAuditLogsByBatchId>>>
export type GetAuditLogsByBatchIdQueryError = void


export function useGetAuditLogsByBatchId<TData = Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError = void>(
 batchId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuditLogsByBatchId>>,
          TError,
          Awaited<ReturnType<typeof getAuditLogsByBatchId>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuditLogsByBatchId<TData = Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError = void>(
 batchId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuditLogsByBatchId>>,
          TError,
          Awaited<ReturnType<typeof getAuditLogsByBatchId>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuditLogsByBatchId<TData = Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError = void>(
 batchId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get audit logs by batch ID
 */

export function useGetAuditLogsByBatchId<TData = Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError = void>(
 batchId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByBatchId>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAuditLogsByBatchIdQueryOptions(batchId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Retrieve all audit logs associated with a specific trace ID (for workflow correlation)
 * @summary Get audit logs by trace ID
 */
export const getAuditLogsByTraceId = (
    traceId: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AuditLogByIdResponse>(
      {url: `/api/v1/audit-logs/by-trace/${traceId}`, method: 'GET', signal
    },
      );
    }
  



export const getGetAuditLogsByTraceIdQueryKey = (traceId?: string,) => {
    return [
    `/api/v1/audit-logs/by-trace/${traceId}`
    ] as const;
    }

    
export const getGetAuditLogsByTraceIdQueryOptions = <TData = Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError = void>(traceId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAuditLogsByTraceIdQueryKey(traceId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAuditLogsByTraceId>>> = ({ signal }) => getAuditLogsByTraceId(traceId, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(traceId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAuditLogsByTraceIdQueryResult = NonNullable<Awaited<ReturnType<typeof getAuditLogsByTraceId>>>
export type GetAuditLogsByTraceIdQueryError = void


export function useGetAuditLogsByTraceId<TData = Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError = void>(
 traceId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuditLogsByTraceId>>,
          TError,
          Awaited<ReturnType<typeof getAuditLogsByTraceId>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuditLogsByTraceId<TData = Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError = void>(
 traceId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuditLogsByTraceId>>,
          TError,
          Awaited<ReturnType<typeof getAuditLogsByTraceId>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuditLogsByTraceId<TData = Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError = void>(
 traceId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get audit logs by trace ID
 */

export function useGetAuditLogsByTraceId<TData = Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError = void>(
 traceId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditLogsByTraceId>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAuditLogsByTraceIdQueryOptions(traceId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Retrieve failed audit events from the dead letter queue for investigation.

**Available filters:**
- `event_type==<string>` - Filter by event type (e.g., SYSTEM_AUDIT, ENTITY_CHANGE)
- `investigation_status==PENDING|INVESTIGATING|RESOLVED|IGNORED` - Filter by investigation status

**Examples:**
- `filters=event_type==SYSTEM_AUDIT`
- `filters=investigation_status==PENDING`
- `filters=event_type==SYSTEM_AUDIT,investigation_status==PENDING`

**Note:** Use comma (,) to separate multiple filter conditions (AND logic). Use pipe (|) for OR logic.

Visit https://www.npmjs.com/package/sequelize-api-paginate for full filter syntax.
 * @summary List dead letter queue
 */
export const getAuditDeadLetters = (
    params?: GetAuditDeadLettersParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<DeadLetterListResponse>(
      {url: `/api/v1/audit-dead-letters`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetAuditDeadLettersQueryKey = (params?: GetAuditDeadLettersParams,) => {
    return [
    `/api/v1/audit-dead-letters`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetAuditDeadLettersQueryOptions = <TData = Awaited<ReturnType<typeof getAuditDeadLetters>>, TError = void>(params?: GetAuditDeadLettersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditDeadLetters>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAuditDeadLettersQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAuditDeadLetters>>> = ({ signal }) => getAuditDeadLetters(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAuditDeadLetters>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAuditDeadLettersQueryResult = NonNullable<Awaited<ReturnType<typeof getAuditDeadLetters>>>
export type GetAuditDeadLettersQueryError = void


export function useGetAuditDeadLetters<TData = Awaited<ReturnType<typeof getAuditDeadLetters>>, TError = void>(
 params: undefined |  GetAuditDeadLettersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditDeadLetters>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuditDeadLetters>>,
          TError,
          Awaited<ReturnType<typeof getAuditDeadLetters>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuditDeadLetters<TData = Awaited<ReturnType<typeof getAuditDeadLetters>>, TError = void>(
 params?: GetAuditDeadLettersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditDeadLetters>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAuditDeadLetters>>,
          TError,
          Awaited<ReturnType<typeof getAuditDeadLetters>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAuditDeadLetters<TData = Awaited<ReturnType<typeof getAuditDeadLetters>>, TError = void>(
 params?: GetAuditDeadLettersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditDeadLetters>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List dead letter queue
 */

export function useGetAuditDeadLetters<TData = Awaited<ReturnType<typeof getAuditDeadLetters>>, TError = void>(
 params?: GetAuditDeadLettersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAuditDeadLetters>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAuditDeadLettersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Re-enqueue a failed audit event from the dead letter queue to the outbox for retry
 * @summary Replay dead letter event
 */
export const replayAuditDeadLetter = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<DeadLetterReplayResponse>(
      {url: `/api/v1/audit-dead-letters/${id}/replay`, method: 'POST', signal
    },
      );
    }
  


export const getReplayAuditDeadLetterMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replayAuditDeadLetter>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof replayAuditDeadLetter>>, TError,{id: string}, TContext> => {

const mutationKey = ['replayAuditDeadLetter'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof replayAuditDeadLetter>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  replayAuditDeadLetter(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReplayAuditDeadLetterMutationResult = NonNullable<Awaited<ReturnType<typeof replayAuditDeadLetter>>>
    
    export type ReplayAuditDeadLetterMutationError = void

    /**
 * @summary Replay dead letter event
 */
export const useReplayAuditDeadLetter = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replayAuditDeadLetter>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof replayAuditDeadLetter>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getReplayAuditDeadLetterMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Export system audit logs to CSV format with optional filters.

**Available filters:**
- `actor_id==<uuid>` - Filter by actor (user) who performed the action
- `module==<string>` - Filter by module/feature area (e.g., CRM, RESIDENT, AUTH)
- `action==<string>` - Filter by specific action (e.g., CREATE_RESIDENT, DELETE_RESIDENT)
- `severity==LOW|MEDIUM|HIGH|CRITICAL` - Filter by severity level
- `created_at>=<datetime>` - Filter logs created after this date
- `created_at<=<datetime>` - Filter logs created before this date

**Examples:**
- `filters=actor_id==123e4567-e89b-12d3-a456-426614174000`
- `filters=module==CRM,action==CREATE_RESIDENT`
- `filters=severity==HIGH,created_at>=2024-01-01T00:00:00Z,created_at<=2024-12-31T23:59:59Z`

**Note:** Use comma (,) to separate multiple filter conditions (AND logic). Use pipe (|) for OR logic.

**Safety limit:** Maximum 10,000 records per export (use maxRecords parameter to adjust).

Visit https://www.npmjs.com/package/sequelize-api-paginate for full filter syntax.
 * @summary Export audit logs to CSV
 */
export const exportAuditLogsToCsv = (
    params?: ExportAuditLogsToCsvParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AuditExportResponse | Blob>(
      {url: `/api/v1/audit-logs/export/csv`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getExportAuditLogsToCsvQueryKey = (params?: ExportAuditLogsToCsvParams,) => {
    return [
    `/api/v1/audit-logs/export/csv`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getExportAuditLogsToCsvQueryOptions = <TData = Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError = void>(params?: ExportAuditLogsToCsvParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getExportAuditLogsToCsvQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof exportAuditLogsToCsv>>> = ({ signal }) => exportAuditLogsToCsv(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ExportAuditLogsToCsvQueryResult = NonNullable<Awaited<ReturnType<typeof exportAuditLogsToCsv>>>
export type ExportAuditLogsToCsvQueryError = void


export function useExportAuditLogsToCsv<TData = Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError = void>(
 params: undefined |  ExportAuditLogsToCsvParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof exportAuditLogsToCsv>>,
          TError,
          Awaited<ReturnType<typeof exportAuditLogsToCsv>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useExportAuditLogsToCsv<TData = Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError = void>(
 params?: ExportAuditLogsToCsvParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof exportAuditLogsToCsv>>,
          TError,
          Awaited<ReturnType<typeof exportAuditLogsToCsv>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useExportAuditLogsToCsv<TData = Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError = void>(
 params?: ExportAuditLogsToCsvParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Export audit logs to CSV
 */

export function useExportAuditLogsToCsv<TData = Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError = void>(
 params?: ExportAuditLogsToCsvParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof exportAuditLogsToCsv>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getExportAuditLogsToCsvQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * Retrieve the change history for a specific entity (e.g., Resident, Contract) showing all modifications made over time.
 * @summary Get entity change history
 */
export const getEntityChangeHistory = (
    params: GetEntityChangeHistoryParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<EntityChangeHistoryResponse>(
      {url: `/api/v1/audit-logs/entity-change-history`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetEntityChangeHistoryQueryKey = (params?: GetEntityChangeHistoryParams,) => {
    return [
    `/api/v1/audit-logs/entity-change-history`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetEntityChangeHistoryQueryOptions = <TData = Awaited<ReturnType<typeof getEntityChangeHistory>>, TError = void>(params: GetEntityChangeHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEntityChangeHistory>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetEntityChangeHistoryQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getEntityChangeHistory>>> = ({ signal }) => getEntityChangeHistory(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getEntityChangeHistory>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetEntityChangeHistoryQueryResult = NonNullable<Awaited<ReturnType<typeof getEntityChangeHistory>>>
export type GetEntityChangeHistoryQueryError = void


export function useGetEntityChangeHistory<TData = Awaited<ReturnType<typeof getEntityChangeHistory>>, TError = void>(
 params: GetEntityChangeHistoryParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEntityChangeHistory>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEntityChangeHistory>>,
          TError,
          Awaited<ReturnType<typeof getEntityChangeHistory>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetEntityChangeHistory<TData = Awaited<ReturnType<typeof getEntityChangeHistory>>, TError = void>(
 params: GetEntityChangeHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEntityChangeHistory>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getEntityChangeHistory>>,
          TError,
          Awaited<ReturnType<typeof getEntityChangeHistory>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetEntityChangeHistory<TData = Awaited<ReturnType<typeof getEntityChangeHistory>>, TError = void>(
 params: GetEntityChangeHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEntityChangeHistory>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get entity change history
 */

export function useGetEntityChangeHistory<TData = Awaited<ReturnType<typeof getEntityChangeHistory>>, TError = void>(
 params: GetEntityChangeHistoryParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getEntityChangeHistory>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetEntityChangeHistoryQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




