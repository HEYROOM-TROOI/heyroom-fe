/**
 * Centralized query-key registry.
 *
 * The actual `queryKeys` object is auto-generated from
 * `src/api/endpoints/*.ts` by `scripts/generate-query-keys.mjs` (run via
 * `npm run gen:api`). This file is a thin re-export so consumers can keep
 * importing from `@/lib/query/keys` even after regeneration.
 *
 * If you need a key that the generator can't produce (cross-resource alias,
 * one-off legacy key), add it here as an extension and re-export.
 */

export { queryKeys, type QueryKeyResource } from "./keys.generated";
