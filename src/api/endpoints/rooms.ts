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
  DeleteRoom200,
  ForceDeleteRoom200,
  GetRoomsParams,
  RestoreRoom200,
  RestoreRoomParams,
  RoomCreateBody,
  RoomListResponse,
  RoomResponse,
  RoomUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * Returns list of rooms. By default, soft-deleted records are excluded (deleted_at==null). To include soft-deleted records, omit the filters parameter or use filters=deleted_at!=null.
 * @summary Get all rooms
 */
export const getRooms = (
    params?: GetRoomsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoomListResponse>(
      {url: `/api/v1/rooms`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetRoomsQueryKey = (params?: GetRoomsParams,) => {
    return [
    `/api/v1/rooms`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetRoomsQueryOptions = <TData = Awaited<ReturnType<typeof getRooms>>, TError = void>(params?: GetRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRoomsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRooms>>> = ({ signal }) => getRooms(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRoomsQueryResult = NonNullable<Awaited<ReturnType<typeof getRooms>>>
export type GetRoomsQueryError = void


export function useGetRooms<TData = Awaited<ReturnType<typeof getRooms>>, TError = void>(
 params: undefined |  GetRoomsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRooms>>,
          TError,
          Awaited<ReturnType<typeof getRooms>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRooms<TData = Awaited<ReturnType<typeof getRooms>>, TError = void>(
 params?: GetRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRooms>>,
          TError,
          Awaited<ReturnType<typeof getRooms>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRooms<TData = Awaited<ReturnType<typeof getRooms>>, TError = void>(
 params?: GetRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all rooms
 */

export function useGetRooms<TData = Awaited<ReturnType<typeof getRooms>>, TError = void>(
 params?: GetRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetRoomsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create room
 */
export const createRoom = (
    roomCreateBody: RoomCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoomResponse>(
      {url: `/api/v1/rooms`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: roomCreateBody, signal
    },
      );
    }
  


export const getCreateRoomMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRoom>>, TError,{data: RoomCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createRoom>>, TError,{data: RoomCreateBody}, TContext> => {

const mutationKey = ['createRoom'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createRoom>>, {data: RoomCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createRoom(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateRoomMutationResult = NonNullable<Awaited<ReturnType<typeof createRoom>>>
    export type CreateRoomMutationBody = RoomCreateBody
    export type CreateRoomMutationError = void

    /**
 * @summary Create room
 */
export const useCreateRoom = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createRoom>>, TError,{data: RoomCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createRoom>>,
        TError,
        {data: RoomCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateRoomMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get room by ID
 */
export const getRoomById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<RoomResponse>(
      {url: `/api/v1/rooms/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetRoomByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/rooms/${id}`
    ] as const;
    }

    
export const getGetRoomByIdQueryOptions = <TData = Awaited<ReturnType<typeof getRoomById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRoomByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRoomById>>> = ({ signal }) => getRoomById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRoomByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getRoomById>>>
export type GetRoomByIdQueryError = void


export function useGetRoomById<TData = Awaited<ReturnType<typeof getRoomById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRoomById>>,
          TError,
          Awaited<ReturnType<typeof getRoomById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRoomById<TData = Awaited<ReturnType<typeof getRoomById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRoomById>>,
          TError,
          Awaited<ReturnType<typeof getRoomById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRoomById<TData = Awaited<ReturnType<typeof getRoomById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get room by ID
 */

export function useGetRoomById<TData = Awaited<ReturnType<typeof getRoomById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetRoomByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update room
 */
export const updateRoom = (
    id: string,
    roomUpdateBody: RoomUpdateBody,
 ) => {
      
      
      return mainInstance<RoomResponse>(
      {url: `/api/v1/rooms/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: roomUpdateBody
    },
      );
    }
  


export const getUpdateRoomMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRoom>>, TError,{id: string;data: RoomUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateRoom>>, TError,{id: string;data: RoomUpdateBody}, TContext> => {

const mutationKey = ['updateRoom'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateRoom>>, {id: string;data: RoomUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateRoom(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateRoomMutationResult = NonNullable<Awaited<ReturnType<typeof updateRoom>>>
    export type UpdateRoomMutationBody = RoomUpdateBody
    export type UpdateRoomMutationError = void

    /**
 * @summary Update room
 */
export const useUpdateRoom = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateRoom>>, TError,{id: string;data: RoomUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateRoom>>,
        TError,
        {id: string;data: RoomUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateRoomMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete room
 */
export const deleteRoom = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteRoom200>(
      {url: `/api/v1/rooms/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteRoomMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteRoom>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteRoom>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteRoom'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteRoom>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteRoom(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteRoomMutationResult = NonNullable<Awaited<ReturnType<typeof deleteRoom>>>
    
    export type DeleteRoomMutationError = void

    /**
 * @summary Delete room
 */
export const useDeleteRoom = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteRoom>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteRoom>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteRoomMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Restores a soft-deleted room by setting deleted_at = null. Use force=true to bypass unique constraint checks.
 * @summary Restore a soft-deleted room
 */
export const restoreRoom = (
    id: string,
    params?: RestoreRoomParams,
 ) => {
      
      
      return mainInstance<RestoreRoom200>(
      {url: `/api/v1/rooms/${id}/restore`, method: 'PUT',
        params
    },
      );
    }
  


export const getRestoreRoomMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreRoom>>, TError,{id: string;params?: RestoreRoomParams}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof restoreRoom>>, TError,{id: string;params?: RestoreRoomParams}, TContext> => {

const mutationKey = ['restoreRoom'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof restoreRoom>>, {id: string;params?: RestoreRoomParams}> = (props) => {
          const {id,params} = props ?? {};

          return  restoreRoom(id,params,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RestoreRoomMutationResult = NonNullable<Awaited<ReturnType<typeof restoreRoom>>>
    
    export type RestoreRoomMutationError = void

    /**
 * @summary Restore a soft-deleted room
 */
export const useRestoreRoom = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreRoom>>, TError,{id: string;params?: RestoreRoomParams}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof restoreRoom>>,
        TError,
        {id: string;params?: RestoreRoomParams},
        TContext
      > => {

      const mutationOptions = getRestoreRoomMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * Permanently deletes a room from the database. Cannot be undone.
 * @summary Permanently delete a room
 */
export const forceDeleteRoom = (
    id: string,
 ) => {
      
      
      return mainInstance<ForceDeleteRoom200>(
      {url: `/api/v1/rooms/${id}/force`, method: 'DELETE'
    },
      );
    }
  


export const getForceDeleteRoomMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteRoom>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof forceDeleteRoom>>, TError,{id: string}, TContext> => {

const mutationKey = ['forceDeleteRoom'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof forceDeleteRoom>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  forceDeleteRoom(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ForceDeleteRoomMutationResult = NonNullable<Awaited<ReturnType<typeof forceDeleteRoom>>>
    
    export type ForceDeleteRoomMutationError = void

    /**
 * @summary Permanently delete a room
 */
export const useForceDeleteRoom = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof forceDeleteRoom>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof forceDeleteRoom>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getForceDeleteRoomMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    