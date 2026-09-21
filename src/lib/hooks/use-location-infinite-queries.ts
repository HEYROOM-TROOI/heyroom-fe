import {
  useInfiniteQuery,
  type UseInfiniteQueryOptions,
  type InfiniteData,
} from "@tanstack/react-query";
import {
  getBuildings,
  getGetBuildingsQueryKey,
  type GetBuildingsQueryResult,
} from "@/api/endpoints/buildings";
import {
  getApartments,
  getGetApartmentsQueryKey,
  type GetApartmentsQueryResult,
} from "@/api/endpoints/apartments";
import {
  getRooms,
  getGetRoomsQueryKey,
  type GetRoomsQueryResult,
} from "@/api/endpoints/rooms";
import { getBeds, getGetBedsQueryKey, type GetBedsQueryResult } from "@/api/endpoints/beds";
import type {
  GetBuildingsParams,
  GetApartmentsParams,
  GetRoomsParams,
  GetBedsParams,
} from "@/api/models";

type PaginatedData = {
  count: number;
  rows: unknown[];
  page: number;
  pageSize: number;
} | null;

type PaginatedResponse = {
  data?: PaginatedData;
};

function getNextPageParam(lastPage: PaginatedResponse): number | undefined {
  const data = lastPage.data;
  if (!data) return undefined;
  const nextPage = data.page + 1;
  if (data.page * data.pageSize < data.count) {
    return nextPage;
  }
  return undefined;
}

// ─── Buildings ───────────────────────────────────────────────────────────────
export function useGetBuildingsInfinite(
  params?: Omit<GetBuildingsParams, "page">,
  options?: Omit<
    UseInfiniteQueryOptions<
      GetBuildingsQueryResult,
      unknown,
      InfiniteData<GetBuildingsQueryResult, number>,
      ReturnType<typeof getGetBuildingsQueryKey>
    >,
    "queryKey" | "queryFn" | "getNextPageParam" | "initialPageParam"
  >,
) {
  const queryKey = getGetBuildingsQueryKey(params);
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      getBuildings({ ...params, page: pageParam as number }, signal),
    getNextPageParam: (lastPage) => getNextPageParam(lastPage),
    initialPageParam: 1,
    ...options,
  });
}

// ─── Apartments ──────────────────────────────────────────────────────────────
export function useGetApartmentsInfinite(
  params?: Omit<GetApartmentsParams, "page">,
  options?: Omit<
    UseInfiniteQueryOptions<
      GetApartmentsQueryResult,
      unknown,
      InfiniteData<GetApartmentsQueryResult, number>,
      ReturnType<typeof getGetApartmentsQueryKey>
    >,
    "queryKey" | "queryFn" | "getNextPageParam" | "initialPageParam"
  >,
) {
  const queryKey = getGetApartmentsQueryKey(params);
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      getApartments({ ...params, page: pageParam as number }, signal),
    getNextPageParam: (lastPage) => getNextPageParam(lastPage),
    initialPageParam: 1,
    ...options,
  });
}

// ─── Rooms ───────────────────────────────────────────────────────────────────
export function useGetRoomsInfinite(
  params?: Omit<GetRoomsParams, "page">,
  options?: Omit<
    UseInfiniteQueryOptions<
      GetRoomsQueryResult,
      unknown,
      InfiniteData<GetRoomsQueryResult, number>,
      ReturnType<typeof getGetRoomsQueryKey>
    >,
    "queryKey" | "queryFn" | "getNextPageParam" | "initialPageParam"
  >,
) {
  const queryKey = getGetRoomsQueryKey(params);
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      getRooms({ ...params, page: pageParam as number }, signal),
    getNextPageParam: (lastPage) => getNextPageParam(lastPage),
    initialPageParam: 1,
    ...options,
  });
}

// ─── Beds ────────────────────────────────────────────────────────────────────
export function useGetBedsInfinite(
  params?: Omit<GetBedsParams, "page">,
  options?: Omit<
    UseInfiniteQueryOptions<
      GetBedsQueryResult,
      unknown,
      InfiniteData<GetBedsQueryResult, number>,
      ReturnType<typeof getGetBedsQueryKey>
    >,
    "queryKey" | "queryFn" | "getNextPageParam" | "initialPageParam"
  >,
) {
  const queryKey = getGetBedsQueryKey(params);
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      getBeds({ ...params, page: pageParam as number }, signal),
    getNextPageParam: (lastPage) => getNextPageParam(lastPage),
    initialPageParam: 1,
    ...options,
  });
}
