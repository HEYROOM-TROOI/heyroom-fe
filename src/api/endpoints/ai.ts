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
  AiCapabilitiesResponse,
  AiChatMessageBody,
  AiChatResultResponse,
  AiConversationsResponse,
  AiDeleteConversationResponse,
  AiMessagesResponse,
  AiRequestResponse,
  ErrorResponse,
  ListAiConversationMessagesParams,
  ListAiConversationsParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





export const getAiCapabilities = (
    
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AiCapabilitiesResponse>(
      {url: `/api/v1/ai/capabilities`, method: 'GET', signal
    },
      );
    }
  



export const getGetAiCapabilitiesQueryKey = () => {
    return [
    `/api/v1/ai/capabilities`
    ] as const;
    }

    
export const getGetAiCapabilitiesQueryOptions = <TData = Awaited<ReturnType<typeof getAiCapabilities>>, TError = ErrorResponse>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiCapabilities>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAiCapabilitiesQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAiCapabilities>>> = ({ signal }) => getAiCapabilities(signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAiCapabilities>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAiCapabilitiesQueryResult = NonNullable<Awaited<ReturnType<typeof getAiCapabilities>>>
export type GetAiCapabilitiesQueryError = ErrorResponse


export function useGetAiCapabilities<TData = Awaited<ReturnType<typeof getAiCapabilities>>, TError = ErrorResponse>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiCapabilities>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAiCapabilities>>,
          TError,
          Awaited<ReturnType<typeof getAiCapabilities>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAiCapabilities<TData = Awaited<ReturnType<typeof getAiCapabilities>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiCapabilities>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAiCapabilities>>,
          TError,
          Awaited<ReturnType<typeof getAiCapabilities>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAiCapabilities<TData = Awaited<ReturnType<typeof getAiCapabilities>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiCapabilities>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useGetAiCapabilities<TData = Awaited<ReturnType<typeof getAiCapabilities>>, TError = ErrorResponse>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiCapabilities>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAiCapabilitiesQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const postAiChatMessage = (
    aiChatMessageBody: AiChatMessageBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AiChatResultResponse>(
      {url: `/api/v1/ai/chat/messages`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: aiChatMessageBody, signal
    },
      );
    }
  


export const getPostAiChatMessageMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAiChatMessage>>, TError,{data: AiChatMessageBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof postAiChatMessage>>, TError,{data: AiChatMessageBody}, TContext> => {

const mutationKey = ['postAiChatMessage'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof postAiChatMessage>>, {data: AiChatMessageBody}> = (props) => {
          const {data} = props ?? {};

          return  postAiChatMessage(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type PostAiChatMessageMutationResult = NonNullable<Awaited<ReturnType<typeof postAiChatMessage>>>
    export type PostAiChatMessageMutationBody = AiChatMessageBody
    export type PostAiChatMessageMutationError = ErrorResponse

    export const usePostAiChatMessage = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof postAiChatMessage>>, TError,{data: AiChatMessageBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof postAiChatMessage>>,
        TError,
        {data: AiChatMessageBody},
        TContext
      > => {

      const mutationOptions = getPostAiChatMessageMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const getAiChatRequest = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AiRequestResponse>(
      {url: `/api/v1/ai/chat/requests/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetAiChatRequestQueryKey = (id?: string,) => {
    return [
    `/api/v1/ai/chat/requests/${id}`
    ] as const;
    }

    
export const getGetAiChatRequestQueryOptions = <TData = Awaited<ReturnType<typeof getAiChatRequest>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiChatRequest>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAiChatRequestQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAiChatRequest>>> = ({ signal }) => getAiChatRequest(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAiChatRequest>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAiChatRequestQueryResult = NonNullable<Awaited<ReturnType<typeof getAiChatRequest>>>
export type GetAiChatRequestQueryError = ErrorResponse


export function useGetAiChatRequest<TData = Awaited<ReturnType<typeof getAiChatRequest>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiChatRequest>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAiChatRequest>>,
          TError,
          Awaited<ReturnType<typeof getAiChatRequest>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAiChatRequest<TData = Awaited<ReturnType<typeof getAiChatRequest>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiChatRequest>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAiChatRequest>>,
          TError,
          Awaited<ReturnType<typeof getAiChatRequest>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetAiChatRequest<TData = Awaited<ReturnType<typeof getAiChatRequest>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiChatRequest>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useGetAiChatRequest<TData = Awaited<ReturnType<typeof getAiChatRequest>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAiChatRequest>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAiChatRequestQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const cancelAiChatRequest = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AiRequestResponse>(
      {url: `/api/v1/ai/chat/requests/${id}/cancel`, method: 'POST', signal
    },
      );
    }
  


export const getCancelAiChatRequestMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelAiChatRequest>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof cancelAiChatRequest>>, TError,{id: string}, TContext> => {

const mutationKey = ['cancelAiChatRequest'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof cancelAiChatRequest>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  cancelAiChatRequest(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CancelAiChatRequestMutationResult = NonNullable<Awaited<ReturnType<typeof cancelAiChatRequest>>>
    
    export type CancelAiChatRequestMutationError = ErrorResponse

    export const useCancelAiChatRequest = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelAiChatRequest>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof cancelAiChatRequest>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getCancelAiChatRequestMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const listAiConversations = (
    params?: ListAiConversationsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AiConversationsResponse>(
      {url: `/api/v1/ai/conversations`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListAiConversationsQueryKey = (params?: ListAiConversationsParams,) => {
    return [
    `/api/v1/ai/conversations`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListAiConversationsQueryOptions = <TData = Awaited<ReturnType<typeof listAiConversations>>, TError = ErrorResponse>(params?: ListAiConversationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversations>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListAiConversationsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listAiConversations>>> = ({ signal }) => listAiConversations(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listAiConversations>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListAiConversationsQueryResult = NonNullable<Awaited<ReturnType<typeof listAiConversations>>>
export type ListAiConversationsQueryError = ErrorResponse


export function useListAiConversations<TData = Awaited<ReturnType<typeof listAiConversations>>, TError = ErrorResponse>(
 params: undefined |  ListAiConversationsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversations>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listAiConversations>>,
          TError,
          Awaited<ReturnType<typeof listAiConversations>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListAiConversations<TData = Awaited<ReturnType<typeof listAiConversations>>, TError = ErrorResponse>(
 params?: ListAiConversationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversations>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listAiConversations>>,
          TError,
          Awaited<ReturnType<typeof listAiConversations>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListAiConversations<TData = Awaited<ReturnType<typeof listAiConversations>>, TError = ErrorResponse>(
 params?: ListAiConversationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversations>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useListAiConversations<TData = Awaited<ReturnType<typeof listAiConversations>>, TError = ErrorResponse>(
 params?: ListAiConversationsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversations>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListAiConversationsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const listAiConversationMessages = (
    id: string,
    params?: ListAiConversationMessagesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<AiMessagesResponse>(
      {url: `/api/v1/ai/conversations/${id}/messages`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListAiConversationMessagesQueryKey = (id?: string,
    params?: ListAiConversationMessagesParams,) => {
    return [
    `/api/v1/ai/conversations/${id}/messages`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListAiConversationMessagesQueryOptions = <TData = Awaited<ReturnType<typeof listAiConversationMessages>>, TError = ErrorResponse>(id: string,
    params?: ListAiConversationMessagesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversationMessages>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListAiConversationMessagesQueryKey(id,params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listAiConversationMessages>>> = ({ signal }) => listAiConversationMessages(id,params, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listAiConversationMessages>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListAiConversationMessagesQueryResult = NonNullable<Awaited<ReturnType<typeof listAiConversationMessages>>>
export type ListAiConversationMessagesQueryError = ErrorResponse


export function useListAiConversationMessages<TData = Awaited<ReturnType<typeof listAiConversationMessages>>, TError = ErrorResponse>(
 id: string,
    params: undefined |  ListAiConversationMessagesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversationMessages>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listAiConversationMessages>>,
          TError,
          Awaited<ReturnType<typeof listAiConversationMessages>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListAiConversationMessages<TData = Awaited<ReturnType<typeof listAiConversationMessages>>, TError = ErrorResponse>(
 id: string,
    params?: ListAiConversationMessagesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversationMessages>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listAiConversationMessages>>,
          TError,
          Awaited<ReturnType<typeof listAiConversationMessages>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListAiConversationMessages<TData = Awaited<ReturnType<typeof listAiConversationMessages>>, TError = ErrorResponse>(
 id: string,
    params?: ListAiConversationMessagesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversationMessages>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useListAiConversationMessages<TData = Awaited<ReturnType<typeof listAiConversationMessages>>, TError = ErrorResponse>(
 id: string,
    params?: ListAiConversationMessagesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listAiConversationMessages>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListAiConversationMessagesQueryOptions(id,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const deleteAiConversation = (
    id: string,
 ) => {
      
      
      return mainInstance<AiDeleteConversationResponse>(
      {url: `/api/v1/ai/conversations/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteAiConversationMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAiConversation>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteAiConversation>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteAiConversation'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteAiConversation>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteAiConversation(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteAiConversationMutationResult = NonNullable<Awaited<ReturnType<typeof deleteAiConversation>>>
    
    export type DeleteAiConversationMutationError = ErrorResponse

    export const useDeleteAiConversation = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAiConversation>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteAiConversation>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteAiConversationMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    