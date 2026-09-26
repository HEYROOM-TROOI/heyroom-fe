/**
 * Auto-generate src/lib/query/keys.generated.ts from Orval-generated endpoint files.
 *
 * Runs after `orval` (see package.json gen:api script). For each file under
 * src/api/endpoints/<resource>.ts:
 *   - Find every `getGet<X>QueryKey` factory exported.
 *   - Read the URL path it returns from its template literal.
 *   - Group by file → resource (camelCased filename, with a few aliases).
 *   - Emit a `queryKeys.<resource>` namespace with:
 *       - `all`    : URL prefix that matches every list + detail of this resource
 *       - `list`   : the bare resource list factory
 *       - `detail` : the per-id detail factory (when present)
 *       - extra factories (sub-resources, standalone keys) keyed by inferred camelCase name
 *
 * Names that need to differ from the heuristic should be aliased in keys.ts,
 * which re-exports queryKeys.generated and may add overrides.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENDPOINTS_DIR = path.join(ROOT, "src/api/endpoints");
const OUT_FILE = path.join(ROOT, "src/lib/query/keys.generated.ts");

// Resource alias: filename → property name on `queryKeys`.
// Anything not listed here is camelCased from the filename.
const RESOURCE_ALIASES = {
  authentication: "auth",
  "audit-logs": "auditLogs",
};

// Property aliases per resource: when the heuristic-derived property name is
// awkward, override here. Keep this list short — most names should be derivable.
const PROPERTY_ALIASES = {
  auditLogs: {
    byBatchId: "byBatch",
    byTraceId: "byTrace",
    entityChangeHistory: "entityHistory",
  },
};

// Resources that need a hand-written shape (because they don't fit the
// list/detail CRUD pattern). The factory receives the parsed entries and
// returns the same shape as `buildResource()`.
const SPECIAL_RESOURCES = {
  auth: (entries) => {
    const profile = entries.find((e) => e.exportName === "getGetProfileQueryKey");
    const props = new Map();
    if (profile) props.set("profile", profile);
    return { resource: "auth", listPath: null, hasAll: false, props };
  },
};

const camelCase = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

function resourceFromFilename(file) {
  const base = file.replace(/\.ts$/, "");
  return RESOURCE_ALIASES[base] ?? camelCase(base);
}

/**
 * Extract every `export const getGet<Name>QueryKey = (...) => { return [...] }`
 * declaration from a file's source.
 *
 * Returns: Array<{ exportName, name, path, isInfinite }>
 *   - exportName: the full `getGet<Name>QueryKey` identifier
 *   - name: just `<Name>` (PascalCase)
 *   - path: the literal URL path (`/api/v1/...`), with `${id}` placeholders
 *   - isInfinite: true if the returned tuple starts with the literal `'infinite'`
 *     (Orval's marker for `useInfiniteQuery` keys)
 */
function parseQueryKeys(source) {
  const results = [];
  const re =
    /export const (getGet[A-Za-z0-9_]+QueryKey)\s*=[^{]*\{[\s\S]*?return\s*\[([\s\S]*?)\]/g;
  let match;
  while ((match = re.exec(source)) !== null) {
    const exportName = match[1];
    const tupleBody = match[2];
    const isInfinite = /^\s*['"]infinite['"]\s*,/.test(tupleBody);
    const pathMatch = tupleBody.match(/`([^`]+)`/);
    if (!pathMatch) continue;
    const urlPath = pathMatch[1];
    const name = exportName.replace(/^getGet/, "").replace(/QueryKey$/, "");
    results.push({ exportName, name, path: urlPath, isInfinite });
  }
  return results;
}

/**
 * Best-effort property name for a query-key entry within a resource.
 *
 * The resource itself owns the canonical "list" + "detail" slots; everything
 * else is mapped by stripping the resource prefix from the key name.
 */
function propertyNameFor(resource, entry, resourceListPath) {
  const { name, path: urlPath, isInfinite } = entry;

  // Infinite query keys go into a dedicated slot so they don't collide with
  // the regular list factory (Orval emits both for paginated endpoints).
  if (isInfinite) return "listInfinite";

  // Bare list path (e.g. `/api/v1/buildings`) → "list"
  if (urlPath === resourceListPath) return "list";

  // Detail path with `${id}` placeholder and `ByIdQueryKey` suffix → "detail"
  if (name.endsWith("ById") && urlPath === `${resourceListPath}/\${id}`) {
    return "detail";
  }

  // Sub-resource of detail: `/api/v1/<resource>/${id}/<sub>` → "<sub>"
  // E.g. residents.documents, residents.roommates
  const subUnderId = urlPath.match(
    new RegExp(`^${escapeRe(resourceListPath)}/\\$\\{id\\}/([^/]+)`),
  );
  if (subUnderId) return camelCase(subUnderId[1]);

  // Standalone under the same resource: `/api/v1/<resource>/<sub>`
  // E.g. notifications.unread-count, files.quota
  const standalone = urlPath.match(new RegExp(`^${escapeRe(resourceListPath)}/([^/]+)$`));
  if (standalone && !standalone[1].includes("${")) {
    return camelCase(standalone[1]);
  }

  // Fallback: derive from the key name itself.
  // Strip the resource singular/plural prefix when present, then lowerFirst.
  let derived = name.replace(/ById$/, "");
  const guessPrefix = guessResourcePrefix(resource);
  for (const prefix of guessPrefix) {
    if (derived.startsWith(prefix) && derived.length > prefix.length) {
      derived = derived.slice(prefix.length);
      break;
    }
  }
  return lowerFirst(derived);
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Possible PascalCase prefixes for a resource (singular + plural forms),
 * used to strip the resource name from a key when deriving sub-property names.
 */
function guessResourcePrefix(resource) {
  const pascal = resource.charAt(0).toUpperCase() + resource.slice(1);
  // crude singularization: drop trailing s
  const singular = pascal.endsWith("s") ? pascal.slice(0, -1) : pascal;
  // Special: auditLogs → also try Audit
  const extras = [];
  if (resource === "auditLogs") extras.push("Audit", "AuditLogs", "AuditLog");
  if (resource === "notifications") extras.push("Notification");
  return [pascal, singular, ...extras];
}

/**
 * Pick a canonical "list path" for a resource — the URL prefix used as `all`.
 * This is the shortest path among all keys that ends with the resource segment.
 */
function pickListPath(resource, entries) {
  const candidates = entries
    .map((e) => e.path)
    .filter((p) => !p.includes("${"))
    .sort((a, b) => a.length - b.length);
  if (candidates.length === 0) {
    // No bare path; fall back to the trunk of the first entry
    const first = entries[0]?.path;
    if (!first) return null;
    return first.replace(/\/\$\{[^}]+\}.*$/, "");
  }
  // Prefer the candidate that contains the resource (or its kebab form) in its tail
  const kebab = resource.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
  const preferred = candidates.find((p) => p.endsWith(kebab) || p.endsWith(resource));
  return preferred ?? candidates[0];
}

function buildResource(resource, entries) {
  const special = SPECIAL_RESOURCES[resource];
  if (special) return special(entries);

  const listPath = pickListPath(resource, entries);
  const props = new Map(); // propertyName → entry

  for (const entry of entries) {
    let prop = propertyNameFor(resource, entry, listPath);
    const aliasMap = PROPERTY_ALIASES[resource];
    if (aliasMap && aliasMap[prop]) prop = aliasMap[prop];

    // Avoid clobbering: if the heuristic produced a duplicate, suffix it.
    let finalProp = prop;
    let i = 2;
    while (props.has(finalProp)) {
      finalProp = `${prop}${i++}`;
    }
    props.set(finalProp, entry);
  }

  return { resource, listPath, props, hasAll: !!listPath };
}

function emitFile(resources) {
  const imports = [];
  const blocks = [];

  for (const { resource, listPath, props, hasAll } of resources) {
    const importNames = [...props.values()].map((e) => e.exportName);
    imports.push(
      `import {\n${importNames.map((n) => `  ${n},`).join("\n")}\n} from "@/api/endpoints/${kebabFor(resource)}";`,
    );

    const lines = [];
    if (hasAll) {
      lines.push(`    all: ["${listPath}"] as const,`);
      lines.push(`    lists: () => ["${listPath}"] as const,`);
    }
    for (const [propName, entry] of props.entries()) {
      // `list` and `detail` get pass-through factories.
      // For other slots we also pass through — the original Orval factory.
      lines.push(`    ${propName}: ${entry.exportName},`);
    }
    blocks.push(`  ${resource}: {\n${lines.join("\n")}\n  },`);
  }

  return `// AUTO-GENERATED — do not edit by hand.
// Run \`npm run gen:keys\` (or \`npm run gen:api\` to regenerate Orval first)
// to refresh this file from src/api/endpoints/*.ts.

${imports.join("\n")}

export const queryKeys = {
${blocks.join("\n")}
} as const;

export type QueryKeyResource = keyof typeof queryKeys;
`;
}

/** Reverse the alias map to find the source filename for a resource. */
function kebabFor(resource) {
  for (const [file, alias] of Object.entries(RESOURCE_ALIASES)) {
    if (alias === resource) return file;
  }
  return resource.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
}

function main() {
  const files = fs
    .readdirSync(ENDPOINTS_DIR)
    .filter((f) => f.endsWith(".ts"))
    .sort();

  const resources = [];
  for (const file of files) {
    const source = fs.readFileSync(path.join(ENDPOINTS_DIR, file), "utf8");
    const entries = parseQueryKeys(source);
    if (entries.length === 0) continue;
    const resource = resourceFromFilename(file);
    resources.push(buildResource(resource, entries));
  }

  // OpenAPI can expose the same CRUD paths under more than one tag while a
  // legacy controller is being migrated (for example `bed.ts` and
  // `beds.ts`).  The generated factories have identical export names in that
  // case, so keep the first resource for a list path and avoid emitting
  // duplicate imports/identifiers.  Files are sorted above, which makes the
  // singular canonical tag win over the legacy plural tag.
  const seenListPaths = new Set();
  const dedupedResources = resources.filter((resource) => {
    if (!resource.listPath) return true;
    if (seenListPaths.has(resource.listPath)) return false;
    seenListPaths.add(resource.listPath);
    return true;
  });

  const out = emitFile(dedupedResources);
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, out, "utf8");

  const stats = dedupedResources
    .map((r) => `  ${r.resource}: ${r.props.size} key(s)`)
    .join("\n");
  console.log(
    `Wrote ${path.relative(ROOT, OUT_FILE)} for ${dedupedResources.length} resources:\n${stats}`,
  );
}

main();
