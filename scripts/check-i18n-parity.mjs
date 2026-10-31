#!/usr/bin/env node
/**
 * i18n key parity check (FE-I18N-01 §5.2 / §7).
 * Every message catalog must expose the exact same key paths for `vi` and `en`.
 * A missing or extra key fails the check — missing keys must never fall
 * through to the other locale silently.
 *
 * Usage: node scripts/check-i18n-parity.mjs
 * Exit codes: 0 = parity OK, 1 = mismatch or invalid JSON.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const messagesDir = join(
  fileURLToPath(new URL(".", import.meta.url)),
  "..",
  "src",
  "i18n",
  "messages",
);

/** Flatten nested catalog objects into "a.b.c" key paths. */
function flatten(obj, prefix = "", out = []) {
  for (const [key, value] of Object.entries(obj ?? {})) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      flatten(value, path, out);
    } else {
      out.push(path);
    }
  }
  return out;
}

function main() {
  const files = readdirSync(messagesDir).filter((f) => f.endsWith(".json"));
  const byNamespace = new Map();

  for (const file of files) {
    const match = /^(?<ns>.+)-(vi|en)\.json$/.exec(file);
    if (!match) {
      console.error(`✖ Unrecognized catalog filename (expected <ns>-<locale>.json): ${file}`);
      process.exitCode = 1;
      continue;
    }
    const ns = match.groups.ns;
    let parsed;
    try {
      parsed = JSON.parse(readFileSync(join(messagesDir, file), "utf8"));
    } catch (error) {
      console.error(`✖ Invalid JSON in ${file}: ${error.message}`);
      process.exitCode = 1;
      continue;
    }
    if (!byNamespace.has(ns)) byNamespace.set(ns, {});
    byNamespace.get(ns)[file.endsWith("-vi.json") ? "vi" : "en"] = flatten(parsed);
  }

  let failed = false;
  for (const [ns, locales] of [...byNamespace.entries()].sort()) {
    const viKeys = new Set(locales.vi ?? []);
    const enKeys = new Set(locales.en ?? []);
    const missingInEn = [...viKeys].filter((k) => !enKeys.has(k));
    const missingInVi = [...enKeys].filter((k) => !viKeys.has(k));

    if (missingInEn.length || missingInVi.length) {
      failed = true;
      console.error(`✖ Namespace "${ns}" key parity failed:`);
      for (const key of missingInEn) console.error(`    missing in en: ${ns}:${key}`);
      for (const key of missingInVi) console.error(`    missing in vi: ${ns}:${key}`);
    } else {
      console.log(`✓ ${ns}: ${viKeys.size} keys, vi/en parity OK`);
    }
  }

  if (failed) {
    console.error("\ni18n parity check FAILED — fix the catalogs above.");
    process.exitCode = 1;
  } else {
    console.log(`\ni18n parity check passed for ${byNamespace.size} namespaces.`);
  }
}

main();
