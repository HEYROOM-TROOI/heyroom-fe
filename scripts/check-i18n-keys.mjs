#!/usr/bin/env node
/**
 * Static t() key resolution check (FE-I18N-01 §7 — key parity + no silent miss).
 *
 * For every .tsx/.ts file under src/app and src/components:
 *  1. Collect scope bindings: `const <name> = useTranslations("<scope>")` and
 *     `const <name> = await getTranslations("<scope>")`.
 *  2. Collect every `<name>("<key>")` literal call in that file.
 *  3. Resolve <scope>.<key> against the merged message tree built from
 *     src/i18n/messages/<ns>-vi.json.
 *
 * Dynamic keys (template literals) are skipped; static misses fail the check.
 * Usage: node scripts/check-i18n-keys.mjs
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const messagesDir = join(root, "src", "i18n", "messages");
const SCAN_DIRS = [
  join(root, "src", "app"),
  join(root, "src", "components"),
  join(root, "src", "lib"),
];

// Build the merged message tree (vi is the source of truth for key structure).
const tree = {};
for (const file of readdirSync(messagesDir)) {
  if (!file.endsWith("-vi.json")) continue;
  const ns = file.replace(/-vi\.json$/, "");
  tree[ns] = JSON.parse(readFileSync(join(messagesDir, file), "utf8"));
}

function resolve(scope, key) {
  // The scope is namespace + optional sub-path into the tree
  // (e.g. "public.header.account"), followed by the t() key path.
  let node = tree;
  for (const part of [...scope.split("."), ...key.split(".")]) {
    if (node === null || typeof node !== "object" || !(part in node)) return false;
    node = node[part];
  }
  return true;
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, files);
    else if (/\.(tsx|ts)$/.test(entry)) files.push(full);
  }
  return files;
}

const SCOPE_RE =
  /(?:const|await\s+const)?\s*(\w+)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\(\s*["'`]([^"'`]+)["'`]\s*\)/g;
const CALL_RE = new Map(); // filled per file

let checked = 0;
let misses = 0;

for (const dir of SCAN_DIRS) {
  for (const file of walk(dir)) {
    const source = readFileSync(file, "utf8");
    // Same var name may bind different scopes in different components of one
    // file (e.g. two `const t = useTranslations(...)`). Resolve a call
    // against ANY of the scopes bound to that variable name in this file.
    const scopes = new Map(); // var name -> scope paths[]
    for (const match of source.matchAll(SCOPE_RE)) {
      const list = scopes.get(match[1]) ?? [];
      list.push(match[2]);
      scopes.set(match[1], list);
    }
    if (scopes.size === 0) continue;
    checked += 1;

    for (const [varName, scopeList] of scopes) {
      const quote = `["'\\u0060]`;
      const callRe = new RegExp(`\\b${varName}\\(\\s*${quote}([\\w.]+)${quote}`, "g");
      for (const call of source.matchAll(callRe)) {
        const key = call[1];
        // Skip dynamic-looking keys (trailing dot = string concatenation).
        if (key.endsWith(".")) continue;
        const resolved = scopeList.some((scope) => resolve(scope, key));
        if (!resolved) {
          misses += 1;
          console.error(`✖ MISSING ${scopeList.join("|")}:${key}  (${relative(root, file)})`);
        }
      }
    }
  }
}

if (misses > 0) {
  console.error(
    `\ni18n key resolution FAILED — ${misses} missing key(s) across ${checked} scoped files.`,
  );
  process.exitCode = 1;
} else {
  console.log(
    `\ni18n key resolution passed — ${checked} scoped files, all static t() keys resolve.`,
  );
}
