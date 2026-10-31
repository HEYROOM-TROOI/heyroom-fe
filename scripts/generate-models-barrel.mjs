/**
 * Rebuild src/api/models/index.ts as a union barrel: `export * from './<file>'`
 * for EVERY model file on disk (index excluded).
 *
 * Why: orval only re-exports models reachable from the CURRENT OpenAPI spec.
 * Legacy model files from older spec generations stay on disk and are still
 * imported by dashboard code (notifications/templates, payment-reminders,
 * technician-board, ...). A spec-only barrel orval regenerates breaks them
 * (missing barrel members). The union barrel keeps both worlds compiling, and
 * runs automatically after orval via the gen:api script.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const modelsDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src",
  "api",
  "models",
);

const files = fs
  .readdirSync(modelsDir)
  .filter((name) => name.endsWith(".ts") && name !== "index.ts")
  .sort();

const barrel = `${files.map((name) => `export * from "./${name.replace(/\.ts$/, "")}";`).join("\n")}\n`;

fs.writeFileSync(path.join(modelsDir, "index.ts"), barrel);
console.log(`models barrel: ${files.length} re-exports written`);
