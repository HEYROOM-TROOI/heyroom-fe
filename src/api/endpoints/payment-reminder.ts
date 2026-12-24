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
  ListPaymentRemindersParams,
  PaymentReminderListResponse,
  PaymentReminderSentResponse
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Unpaid bills in your properties with their reminder history
 */
export const listPaymentReminders = (
    params?: ListPaymentRemindersParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PaymentReminderListResponse>(
      {url: `/api/v1/payment-reminders`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getListPaymentRemindersQueryKey = (params?: ListPaymentRemindersParams,) => {
    return [
    `/api/v1/payment-reminders`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getListPaymentRemindersQueryOptions = <TData = Awaited<ReturnType<typeof listPaymentReminders>>, TError = ErrorResponse>(params?: ListPaymentRemindersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPaymentReminders>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListPaymentRemindersQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listPaymentReminders>>> = ({ signal }) => listPaymentReminders(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listPaymentReminders>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListPaymentRemindersQueryResult = NonNullable<Awaited<ReturnType<typeof listPaymentReminders>>>
export type ListPaymentRemindersQueryError = ErrorResponse


export function useListPaymentReminders<TData = Awaited<ReturnType<typeof listPaymentReminders>>, TError = ErrorResponse>(
 params: undefined |  ListPaymentRemindersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPaymentReminders>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listPaymentReminders>>,
          TError,
          Awaited<ReturnType<typeof listPaymentReminders>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListPaymentReminders<TData = Awaited<ReturnType<typeof listPaymentReminders>>, TError = ErrorResponse>(
 params?: ListPaymentRemindersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPaymentReminders>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listPaymentReminders>>,
          TError,
          Awaited<ReturnType<typeof listPaymentReminders>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListPaymentReminders<TData = Awaited<ReturnType<typeof listPaymentReminders>>, TError = ErrorResponse>(
 params?: ListPaymentRemindersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPaymentReminders>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Unpaid bills in your properties with their reminder history
 */

export function useListPaymentReminders<TData = Awaited<ReturnType<typeof listPaymentReminders>>, TError = ErrorResponse>(
 params?: ListPaymentRemindersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listPaymentReminders>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListPaymentRemindersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Landlord reminds the tenant of one bill now (once every 6 hours)
 */
export const sendPaymentReminder = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PaymentReminderSentResponse>(
      {url: `/api/v1/payment-reminders/${id}/send`, method: 'POST', signal
    },
      );
    }
  


export const getSendPaymentReminderMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof sendPaymentReminder>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof sendPaymentReminder>>, TError,{id: string}, TContext> => {

const mutationKey = ['sendPaymentReminder'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof sendPaymentReminder>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  sendPaymentReminder(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type SendPaymentReminderMutationResult = NonNullable<Awaited<ReturnType<typeof sendPaymentReminder>>>
    
    export type SendPaymentReminderMutationError = ErrorResponse

    /**
 * @summary Landlord reminds the tenant of one bill now (once every 6 hours)
 */
export const useSendPaymentReminder = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof sendPaymentReminder>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof sendPaymentReminder>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getSendPaymentReminderMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    