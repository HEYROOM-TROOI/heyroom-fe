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
  BuildingListResponse,
  ErrorResponse,
  GetPropertiesParams,
  GetPropertyBuildingsParams,
  GetPropertyTrashParams,
  PropertyCreateBody,
  PropertyDeleteResponse,
  PropertyListResponse,
  PropertyPermanentDeleteResponse,
  PropertyResponse,
  PropertyRestoreResponse,
  PropertyUpdateBody
} from '../models';

import { mainInstance } from '../mutator/custom-instance';





/**
 * @summary List properties
 */
export const getProperties = (
    params?: GetPropertiesParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PropertyListResponse>(
      {url: `/api/v1/properties`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetPropertiesQueryKey = (params?: GetPropertiesParams,) => {
    return [
    `/api/v1/properties`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetPropertiesQueryOptions = <TData = Awaited<ReturnType<typeof getProperties>>, TError = ErrorResponse>(params?: GetPropertiesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProperties>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPropertiesQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getProperties>>> = ({ signal }) => getProperties(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getProperties>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPropertiesQueryResult = NonNullable<Awaited<ReturnType<typeof getProperties>>>
export type GetPropertiesQueryError = ErrorResponse


export function useGetProperties<TData = Awaited<ReturnType<typeof getProperties>>, TError = ErrorResponse>(
 params: undefined |  GetPropertiesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProperties>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getProperties>>,
          TError,
          Awaited<ReturnType<typeof getProperties>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetProperties<TData = Awaited<ReturnType<typeof getProperties>>, TError = ErrorResponse>(
 params?: GetPropertiesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProperties>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getProperties>>,
          TError,
          Awaited<ReturnType<typeof getProperties>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetProperties<TData = Awaited<ReturnType<typeof getProperties>>, TError = ErrorResponse>(
 params?: GetPropertiesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProperties>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List properties
 */

export function useGetProperties<TData = Awaited<ReturnType<typeof getProperties>>, TError = ErrorResponse>(
 params?: GetPropertiesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProperties>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPropertiesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Create property
 */
export const createProperty = (
    propertyCreateBody: PropertyCreateBody,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PropertyResponse>(
      {url: `/api/v1/properties`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: propertyCreateBody, signal
    },
      );
    }
  


export const getCreatePropertyMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createProperty>>, TError,{data: PropertyCreateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof createProperty>>, TError,{data: PropertyCreateBody}, TContext> => {

const mutationKey = ['createProperty'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createProperty>>, {data: PropertyCreateBody}> = (props) => {
          const {data} = props ?? {};

          return  createProperty(data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreatePropertyMutationResult = NonNullable<Awaited<ReturnType<typeof createProperty>>>
    export type CreatePropertyMutationBody = PropertyCreateBody
    export type CreatePropertyMutationError = ErrorResponse

    /**
 * @summary Create property
 */
export const useCreateProperty = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createProperty>>, TError,{data: PropertyCreateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createProperty>>,
        TError,
        {data: PropertyCreateBody},
        TContext
      > => {

      const mutationOptions = getCreatePropertyMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Get property by ID
 */
export const getPropertyById = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PropertyResponse>(
      {url: `/api/v1/properties/${id}`, method: 'GET', signal
    },
      );
    }
  



export const getGetPropertyByIdQueryKey = (id?: string,) => {
    return [
    `/api/v1/properties/${id}`
    ] as const;
    }

    
export const getGetPropertyByIdQueryOptions = <TData = Awaited<ReturnType<typeof getPropertyById>>, TError = ErrorResponse>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyById>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPropertyByIdQueryKey(id);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPropertyById>>> = ({ signal }) => getPropertyById(id, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPropertyById>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPropertyByIdQueryResult = NonNullable<Awaited<ReturnType<typeof getPropertyById>>>
export type GetPropertyByIdQueryError = ErrorResponse


export function useGetPropertyById<TData = Awaited<ReturnType<typeof getPropertyById>>, TError = ErrorResponse>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyById>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyById>>,
          TError,
          Awaited<ReturnType<typeof getPropertyById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyById<TData = Awaited<ReturnType<typeof getPropertyById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyById>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyById>>,
          TError,
          Awaited<ReturnType<typeof getPropertyById>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyById<TData = Awaited<ReturnType<typeof getPropertyById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyById>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Get property by ID
 */

export function useGetPropertyById<TData = Awaited<ReturnType<typeof getPropertyById>>, TError = ErrorResponse>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyById>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPropertyByIdQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Update property
 */
export const updateProperty = (
    id: string,
    propertyUpdateBody: PropertyUpdateBody,
 ) => {
      
      
      return mainInstance<PropertyResponse>(
      {url: `/api/v1/properties/${id}`, method: 'PATCH',
      headers: {'Content-Type': 'application/json', },
      data: propertyUpdateBody
    },
      );
    }
  


export const getUpdatePropertyMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateProperty>>, TError,{id: string;data: PropertyUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof updateProperty>>, TError,{id: string;data: PropertyUpdateBody}, TContext> => {

const mutationKey = ['updateProperty'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateProperty>>, {id: string;data: PropertyUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  updateProperty(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdatePropertyMutationResult = NonNullable<Awaited<ReturnType<typeof updateProperty>>>
    export type UpdatePropertyMutationBody = PropertyUpdateBody
    export type UpdatePropertyMutationError = ErrorResponse

    /**
 * @summary Update property
 */
export const useUpdateProperty = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateProperty>>, TError,{id: string;data: PropertyUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateProperty>>,
        TError,
        {id: string;data: PropertyUpdateBody},
        TContext
      > => {

      const mutationOptions = getUpdatePropertyMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Replace property
 */
export const replaceProperty = (
    id: string,
    propertyUpdateBody: PropertyUpdateBody,
 ) => {
      
      
      return mainInstance<PropertyResponse>(
      {url: `/api/v1/properties/${id}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: propertyUpdateBody
    },
      );
    }
  


export const getReplacePropertyMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceProperty>>, TError,{id: string;data: PropertyUpdateBody}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof replaceProperty>>, TError,{id: string;data: PropertyUpdateBody}, TContext> => {

const mutationKey = ['replaceProperty'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof replaceProperty>>, {id: string;data: PropertyUpdateBody}> = (props) => {
          const {id,data} = props ?? {};

          return  replaceProperty(id,data,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReplacePropertyMutationResult = NonNullable<Awaited<ReturnType<typeof replaceProperty>>>
    export type ReplacePropertyMutationBody = PropertyUpdateBody
    export type ReplacePropertyMutationError = ErrorResponse

    /**
 * @summary Replace property
 */
export const useReplaceProperty = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof replaceProperty>>, TError,{id: string;data: PropertyUpdateBody}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof replaceProperty>>,
        TError,
        {id: string;data: PropertyUpdateBody},
        TContext
      > => {

      const mutationOptions = getReplacePropertyMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Soft delete property
 */
export const deleteProperty = (
    id: string,
 ) => {
      
      
      return mainInstance<PropertyDeleteResponse>(
      {url: `/api/v1/properties/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getDeletePropertyMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteProperty>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof deleteProperty>>, TError,{id: string}, TContext> => {

const mutationKey = ['deleteProperty'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteProperty>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  deleteProperty(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeletePropertyMutationResult = NonNullable<Awaited<ReturnType<typeof deleteProperty>>>
    
    export type DeletePropertyMutationError = ErrorResponse

    /**
 * @summary Soft delete property
 */
export const useDeleteProperty = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteProperty>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteProperty>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getDeletePropertyMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary List buildings in a property
 */
export const getPropertyBuildings = (
    id: string,
    params?: GetPropertyBuildingsParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<BuildingListResponse>(
      {url: `/api/v1/properties/${id}/buildings`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetPropertyBuildingsQueryKey = (id?: string,
    params?: GetPropertyBuildingsParams,) => {
    return [
    `/api/v1/properties/${id}/buildings`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetPropertyBuildingsQueryOptions = <TData = Awaited<ReturnType<typeof getPropertyBuildings>>, TError = ErrorResponse>(id: string,
    params?: GetPropertyBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBuildings>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPropertyBuildingsQueryKey(id,params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPropertyBuildings>>> = ({ signal }) => getPropertyBuildings(id,params, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(id), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPropertyBuildings>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPropertyBuildingsQueryResult = NonNullable<Awaited<ReturnType<typeof getPropertyBuildings>>>
export type GetPropertyBuildingsQueryError = ErrorResponse


export function useGetPropertyBuildings<TData = Awaited<ReturnType<typeof getPropertyBuildings>>, TError = ErrorResponse>(
 id: string,
    params: undefined |  GetPropertyBuildingsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBuildings>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyBuildings>>,
          TError,
          Awaited<ReturnType<typeof getPropertyBuildings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyBuildings<TData = Awaited<ReturnType<typeof getPropertyBuildings>>, TError = ErrorResponse>(
 id: string,
    params?: GetPropertyBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBuildings>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyBuildings>>,
          TError,
          Awaited<ReturnType<typeof getPropertyBuildings>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyBuildings<TData = Awaited<ReturnType<typeof getPropertyBuildings>>, TError = ErrorResponse>(
 id: string,
    params?: GetPropertyBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBuildings>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List buildings in a property
 */

export function useGetPropertyBuildings<TData = Awaited<ReturnType<typeof getPropertyBuildings>>, TError = ErrorResponse>(
 id: string,
    params?: GetPropertyBuildingsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyBuildings>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPropertyBuildingsQueryOptions(id,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary List soft-deleted properties
 */
export const getPropertyTrash = (
    params?: GetPropertyTrashParams,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PropertyListResponse>(
      {url: `/api/v1/property-trash`, method: 'GET',
        params, signal
    },
      );
    }
  



export const getGetPropertyTrashQueryKey = (params?: GetPropertyTrashParams,) => {
    return [
    `/api/v1/property-trash`, ...(params ? [params]: [])
    ] as const;
    }

    
export const getGetPropertyTrashQueryOptions = <TData = Awaited<ReturnType<typeof getPropertyTrash>>, TError = ErrorResponse>(params?: GetPropertyTrashParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyTrash>>, TError, TData>>, }
) => {

const {query: queryOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPropertyTrashQueryKey(params);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPropertyTrash>>> = ({ signal }) => getPropertyTrash(params, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPropertyTrash>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPropertyTrashQueryResult = NonNullable<Awaited<ReturnType<typeof getPropertyTrash>>>
export type GetPropertyTrashQueryError = ErrorResponse


export function useGetPropertyTrash<TData = Awaited<ReturnType<typeof getPropertyTrash>>, TError = ErrorResponse>(
 params: undefined |  GetPropertyTrashParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyTrash>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyTrash>>,
          TError,
          Awaited<ReturnType<typeof getPropertyTrash>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyTrash<TData = Awaited<ReturnType<typeof getPropertyTrash>>, TError = ErrorResponse>(
 params?: GetPropertyTrashParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyTrash>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPropertyTrash>>,
          TError,
          Awaited<ReturnType<typeof getPropertyTrash>>
        > , 'initialData'
      >, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPropertyTrash<TData = Awaited<ReturnType<typeof getPropertyTrash>>, TError = ErrorResponse>(
 params?: GetPropertyTrashParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyTrash>>, TError, TData>>, }
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary List soft-deleted properties
 */

export function useGetPropertyTrash<TData = Awaited<ReturnType<typeof getPropertyTrash>>, TError = ErrorResponse>(
 params?: GetPropertyTrashParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPropertyTrash>>, TError, TData>>, }
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPropertyTrashQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




/**
 * @summary Restore a soft-deleted property
 */
export const restoreProperty = (
    id: string,
 signal?: AbortSignal
) => {
      
      
      return mainInstance<PropertyRestoreResponse>(
      {url: `/api/v1/property-trash/${id}/restore`, method: 'POST', signal
    },
      );
    }
  


export const getRestorePropertyMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreProperty>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof restoreProperty>>, TError,{id: string}, TContext> => {

const mutationKey = ['restoreProperty'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof restoreProperty>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  restoreProperty(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type RestorePropertyMutationResult = NonNullable<Awaited<ReturnType<typeof restoreProperty>>>
    
    export type RestorePropertyMutationError = ErrorResponse

    /**
 * @summary Restore a soft-deleted property
 */
export const useRestoreProperty = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof restoreProperty>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof restoreProperty>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getRestorePropertyMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    /**
 * @summary Permanently delete a property and its physical structure
 */
export const permanentlyDeleteProperty = (
    id: string,
 ) => {
      
      
      return mainInstance<PropertyPermanentDeleteResponse>(
      {url: `/api/v1/property-trash/${id}`, method: 'DELETE'
    },
      );
    }
  


export const getPermanentlyDeletePropertyMutationOptions = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof permanentlyDeleteProperty>>, TError,{id: string}, TContext>, }
): UseMutationOptions<Awaited<ReturnType<typeof permanentlyDeleteProperty>>, TError,{id: string}, TContext> => {

const mutationKey = ['permanentlyDeleteProperty'];
const {mutation: mutationOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof permanentlyDeleteProperty>>, {id: string}> = (props) => {
          const {id} = props ?? {};

          return  permanentlyDeleteProperty(id,)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type PermanentlyDeletePropertyMutationResult = NonNullable<Awaited<ReturnType<typeof permanentlyDeleteProperty>>>
    
    export type PermanentlyDeletePropertyMutationError = ErrorResponse

    /**
 * @summary Permanently delete a property and its physical structure
 */
export const usePermanentlyDeleteProperty = <TError = ErrorResponse,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof permanentlyDeleteProperty>>, TError,{id: string}, TContext>, }
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof permanentlyDeleteProperty>>,
        TError,
        {id: string},
        TContext
      > => {

      const mutationOptions = getPermanentlyDeletePropertyMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    