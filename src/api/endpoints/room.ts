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
  ErrorResponse,
  GetRoomsParams,
  RoomCreateBody,
  RoomDeleteResponse,
  RoomListResponse,
  RoomResponse,
  RoomUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List rooms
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

    
export const getGetRoomsQueryOptions = <TData = Awaited<ReturnType<typeof getRooms>>, TError = ErrorResponse>(params?: GetRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRoomsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRooms>>> = ({ signal }) => getRooms(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRoomsQueryResult = NonNullable<Awaited<ReturnType<typeof getRooms>>>
export type GetRoomsQueryError = ErrorResponse


export function useGetRooms<TData = Awaited<ReturnType<typeof getRooms>>, TError = ErrorResponse>(
 params: undefined |  GetRoomsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRooms>>,
          TError,
          Awaited<ReturnType<typeof getRooms>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRooms<TData = Awaited<ReturnType<typeof getRooms>>, TError = ErrorResponse>(
 params?: GetRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRooms>>,
          TError,
          Awaited<ReturnType<typeof getRooms>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRooms<TData = Awaited<ReturnType<typeof getRooms>>, TError = ErrorResponse>(
 params?: GetRoomsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRooms>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List rooms
 */

export function useGetRooms<TData = Awaited<ReturnType<typeof getRooms>>, TError = ErrorResponse>(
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
  


export const getCreateRoomMutationOptions = <TError = ErrorResponse,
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
    export type CreateRoomMutationError = ErrorResponse

    /**
 * @summary Create room
 */
export const useCreateRoom = <TError = ErrorResponse,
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

    
export const getGetRoomByIdQueryOptions = <TData = Awaited<ReturnType<typeof getRoomById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetRoomByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getRoomById>>> = ({ signal }) => getRoomById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetRoomByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getRoomById>>>
export type GetRoomByIdQueryError = ErrorResponse


export function useGetRoomById<TData = Awaited<ReturnType<typeof getRoomById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRoomById>>,
          TError,
          Awaited<ReturnType<typeof getRoomById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRoomById<TData = Awaited<ReturnType<typeof getRoomById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getRoomById>>,
          TError,
          Awaited<ReturnType<typeof getRoomById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetRoomById<TData = Awaited<ReturnType<typeof getRoomById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getRoomById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get room by ID
 */

export function useGetRoomById<TData = Awaited<ReturnType<typeof getRoomById>>, TError = ErrorResponse>(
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
      {url: `/api/v1/rooms/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: roomUpdateBody
    },
      );
    }
  


export const getUpdateRoomMutationOptions = <TError = ErrorResponse,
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
    export type UpdateRoomMutationError = ErrorResponse

    /**
 * @summary Update room
 */
export const useUpdateRoom = <TError = ErrorResponse,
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
 * @summary Replace room
 */
export const replaceRoom = (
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
  


export const getReplaceRoomMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceRoom>>, TError,{id: string;data: RoomUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof replaceRoom>>, TError,{id: string;data: RoomUpdateBody}, TContext> => {

const mutationKey = ['replaceRoom'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof replaceRoom>>, {id: string;data: RoomUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  replaceRoom(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReplaceRoomMutationResult = NonNullable<Awaited<ReturnType<typeof replaceRoom>>>
    export type ReplaceRoomMutationBody = RoomUpdateBody
    export type ReplaceRoomMutationError = ErrorResponse

    /**
 * @summary Replace room
 */
export const useReplaceRoom = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceRoom>>, TError,{id: string;data: RoomUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof replaceRoom>>,
        TError,
        {id: string;data: RoomUpdateBody},
        TContext
      > => {

      const mutationOptions = getReplaceRoomMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Soft delete room
 */
export const deleteRoom = (
    id: string,
 ) => {
      
      
      return mainInstance<RoomDeleteResponse>(
      {url: `/api/v1/rooms/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteRoomMutationOptions = <TError = ErrorResponse,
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
    
    export type DeleteRoomMutationError = ErrorResponse

    /**
 * @summary Soft delete room
 */
export const useDeleteRoom = <TError = ErrorResponse,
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
    