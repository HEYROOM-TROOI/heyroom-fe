/**
 * Reusable cache-invalidation helpers.
 *
 * Centralizes the post-mutation cache sync so every CRUD module shares the
 * same behavior. Components/forms call these instead of writing
 * `queryClient.invalidateQueries({ queryKey: [...] })` by hand with a
 * re-typed string key.
 *
 * Usage in a mutation:
 *
 *   const invalidate = useInvalidate();
 *
 *   const mutation = useUpdateBuilding({
 *     mutation: {
 *       onSuccess: (_data, vars) => {
 *         invalidate.resource("buildings", vars.id); // list + detail
 *       },
 *     },
 *   });
 *
 * For optimistic updates use `setDetail`/`setList` to write directly into
 * the cache before the network round-trip, paired with `resource()` in
 * onSettled to reconcile against server truth.
 */

import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { queryKeys } from "./keys";

/**
 * Resources that expose `all` (a prefix that matches every list + detail
 * permutation). Most CRUD modules. Excludes `auth` (only profile),
 * `auditLogs` (read-only, multiple specialized keys), and a couple of
 * config-style resources whose layout doesn't match the standard pattern.
 */
export type InvalidatableResource =
  | "apartments"
  | "beds"
  | "bills"
  | "buildings"
  | "contractFiles"
  | "contractTypes"
  | "contracts"
  | "debtReminderPolicies"
  | "files"
  | "incidentFiles"
  | "incidentTypes"
  | "incidents"
  | "notificationTemplates"
  | "notifications"
  | "permissions"
  | "posts"
  | "property"
  | "residents"
  | "rolePermissions"
  | "roles"
  | "rooms"
  | "systemConfigs"
  | "technicians"
  | "userRoles"
  | "users";

/**
 * Subset of resources that also have a per-id `detail()` factory. (Some
 * resources — e.g. role-permissions, user-roles list — are list-only.)
 */
const resourcesWithDetail = [
  "apartments",
  "beds",
  "bills",
  "buildings",
  "contractFiles",
  "contractTypes",
  "contracts",
  "debtReminderPolicies",
  "files",
  "incidentFiles",
  "incidentTypes",
  "incidents",
  "notificationTemplates",
  "notifications",
  "permissions",
  "posts",
  "property",
  "residents",
  "roles",
  "rooms",
  "systemConfigs",
  "technicians",
  "userRoles",
  "users",
] as const;

export type ResourceWithDetail = (typeof resourcesWithDetail)[number];

const queryKeyAliases: Record<string, string> = {
  beds: "bed",
  buildings: "building",
  rooms: "room",
};

function hasDetail(r: InvalidatableResource): r is ResourceWithDetail {
  return (resourcesWithDetail as ReadonlyArray<string>).includes(r);
}

/**
 * Imperative API. Use when you have a `QueryClient` outside React
 * (e.g., a route handler, a service, a Zustand store).
 */
export function createInvalidator(queryClient: QueryClient) {
  /**
   * Invalidate every cache entry for a resource. With `id` provided, also
   * invalidates that detail entry explicitly (the list-prefix invalidation
   * already covers it, but being explicit makes intent obvious in code).
   *
   * Examples:
   *   invalidate("buildings")            -> all building lists + details
   *   invalidate("buildings", id)        -> all lists + this detail
   *   invalidate(["buildings","rooms"])  -> two resources at once
   */
  function resource(
    resource: InvalidatableResource | ReadonlyArray<InvalidatableResource>,
    id?: string,
  ) {
    const resources: ReadonlyArray<InvalidatableResource> = Array.isArray(resource)
      ? resource
      : [resource as InvalidatableResource];
    return Promise.all(
      resources.flatMap((r) => {
        const entry = queryKeys[(queryKeyAliases[r] ?? r) as keyof typeof queryKeys] as {
          all: readonly [string];
        };
        const promises: Array<Promise<void>> = [
          queryClient.invalidateQueries({ queryKey: entry.all }),
        ];
        if (id && hasDetail(r)) {
          const detailEntry = queryKeys[
            (queryKeyAliases[r] ?? r) as keyof typeof queryKeys
          ] as unknown as {
            detail: (id?: string) => readonly unknown[];
          };
          promises.push(
            queryClient.invalidateQueries({
              queryKey: detailEntry.detail(id),
            }),
          );
        }
        return promises;
      }),
    );
  }

  /**
   * Remove a single record from the cache (use after a delete mutation
   * when you want it gone instantly without waiting for refetch).
   */
  function removeDetail(r: ResourceWithDetail, id: string) {
    const detailEntry = queryKeys[
      (queryKeyAliases[r] ?? r) as keyof typeof queryKeys
    ] as unknown as {
      detail: (id?: string) => readonly unknown[];
    };
    queryClient.removeQueries({ queryKey: detailEntry.detail(id) });
  }

  /**
   * Optimistic helper: write a new value into a detail cache entry.
   * Returns the previous value so an `onError` handler can roll back.
   */
  function setDetail<TData>(r: ResourceWithDetail, id: string, data: TData) {
    const detailEntry = queryKeys[
      (queryKeyAliases[r] ?? r) as keyof typeof queryKeys
    ] as unknown as {
      detail: (id?: string) => readonly unknown[];
    };
    const key = detailEntry.detail(id);
    const previous = queryClient.getQueryData<TData>(key);
    queryClient.setQueryData(key, data);
    return previous;
  }

  /**
   * Optimistic helper: mutate every cached list page for a resource at once.
   * `updater` receives the cached page and must return the next page (or
   * undefined to leave it untouched).
   */
  function updateLists<TPage>(
    r: InvalidatableResource,
    updater: (page: TPage) => TPage | undefined,
  ) {
    const entry = queryKeys[(queryKeyAliases[r] ?? r) as keyof typeof queryKeys] as {
      all: readonly [string];
    };
    queryClient.setQueriesData<TPage>({ queryKey: entry.all }, (page) => {
      if (page === undefined) return page;
      const next = updater(page);
      return next ?? page;
    });
  }

  /**
   * Drop every cached query (useful on logout).
   */
  function clearAll() {
    queryClient.clear();
  }

  return { resource, removeDetail, setDetail, updateLists, clearAll };
}

export type Invalidator = ReturnType<typeof createInvalidator>;

/**
 * React hook variant. Stable reference per render — safe to depend on in
 * mutation `onSuccess`/`onSettled` callbacks.
 */
export function useInvalidate(): Invalidator {
  const queryClient = useQueryClient();
  return createInvalidator(queryClient);
}
