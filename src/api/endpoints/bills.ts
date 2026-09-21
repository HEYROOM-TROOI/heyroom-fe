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
  BillCreateBody,
  BillListResponse,
  BillResponse,
  BillUpdateBody,
  DeleteBill200,
  GetBillsParams
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary Get all bills
 */
export const getBills = (
    params?: GetBillsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillListResponse>(
      {url: `/api/v1/bills`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetBillsQueryKey = (params?: GetBillsParams,) => {
    return [
    `/api/v1/bills`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetBillsQueryOptions = <TData = Awaited<ReturnType<typeof getBills>>, TError = void>(params?: GetBillsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBills>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBillsQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBills>>> = ({ signal }) => getBills(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBills>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBillsQueryResult = NonNullable<Awaited<ReturnType<typeof getBills>>>
export type GetBillsQueryError = void


export function useGetBills<TData = Awaited<ReturnType<typeof getBills>>, TError = void>(
 params: undefined |  GetBillsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBills>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBills>>,
          TError,
          Awaited<ReturnType<typeof getBills>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBills<TData = Awaited<ReturnType<typeof getBills>>, TError = void>(
 params?: GetBillsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBills>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBills>>,
          TError,
          Awaited<ReturnType<typeof getBills>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBills<TData = Awaited<ReturnType<typeof getBills>>, TError = void>(
 params?: GetBillsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBills>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get all bills
 */

export function useGetBills<TData = Awaited<ReturnType<typeof getBills>>, TError = void>(
 params?: GetBillsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBills>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetBillsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create a new bill with items
 */
export const createBill = (
    billCreateBody: BillCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillResponse>(
      {url: `/api/v1/bills`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: billCreateBody, signal
    },
      );
    }
  


export const getCreateBillMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createBill>>, TError,{data: BillCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createBill>>, TError,{data: BillCreateBody}, TContext> => {

const mutationKey = ['createBill'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createBill>>, {data: BillCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createBill(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateBillMutationResult = NonNullable<Awaited<ReturnType<typeof createBill>>>
    export type CreateBillMutationBody = BillCreateBody
    export type CreateBillMutationError = void

    /**
 * @summary Create a new bill with items
 */
export const useCreateBill = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createBill>>, TError,{data: BillCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createBill>>,
        TError,
        {data: BillCreateBody},
        TContext
      > => {

      const mutationOptions = getCreateBillMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get bill by ID
 */
export const getBillById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BillResponse>(
      {url: `/api/v1/bills/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetBillByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/bills/${id}`
    ] as const;
    }

    
export const getGetBillByIdQueryOptions = <TData = Awaited<ReturnType<typeof getBillById>>, TError = void>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetBillByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getBillById>>> = ({ signal }) => getBillById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getBillById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetBillByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getBillById>>>
export type GetBillByIdQueryError = void


export function useGetBillById<TData = Awaited<ReturnType<typeof getBillById>>, TError = void>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBillById>>,
          TError,
          Awaited<ReturnType<typeof getBillById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBillById<TData = Awaited<ReturnType<typeof getBillById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getBillById>>,
          TError,
          Awaited<ReturnType<typeof getBillById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetBillById<TData = Awaited<ReturnType<typeof getBillById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get bill by ID
 */

export function useGetBillById<TData = Awaited<ReturnType<typeof getBillById>>, TError = void>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getBillById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetBillByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update bill
 */
export const updateBill = (
    id: string,
    billUpdateBody: BillUpdateBody,
 ) => {
      
      
      return mainInstance<BillResponse>(
      {url: `/api/v1/bills/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: billUpdateBody
    },
      );
    }
  


export const getUpdateBillMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateBill>>, TError,{id: string;data: BillUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateBill>>, TError,{id: string;data: BillUpdateBody}, TContext> => {

const mutationKey = ['updateBill'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateBill>>, {id: string;data: BillUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateBill(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateBillMutationResult = NonNullable<Awaited<ReturnType<typeof updateBill>>>
    export type UpdateBillMutationBody = BillUpdateBody
    export type UpdateBillMutationError = void

    /**
 * @summary Update bill
 */
export const useUpdateBill = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateBill>>, TError,{id: string;data: BillUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateBill>>,
        TError,
        {id: string;data: BillUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdateBillMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Delete bill
 */
export const deleteBill = (
    id: string,
 ) => {
      
      
      return mainInstance<DeleteBill200>(
      {url: `/api/v1/bills/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeleteBillMutationOptions = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteBill>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteBill>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteBill'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteBill>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteBill(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteBillMutationResult = NonNullable<Awaited<ReturnType<typeof deleteBill>>>
    
    export type DeleteBillMutationError = void

    /**
 * @summary Delete bill
 */
export const useDeleteBill = <TError = void,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteBill>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteBill>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeleteBillMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    