import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // Isolated acceptance runtime copies contain generated Next bundles.
    ".b06-runtime/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Auto-generated API files — skip linting entirely
    "src/api/**",
  ]),
  {
    rules: {
      // React Hook Form's watch() triggers this — it's a known false positive
      // watch() is safe to use outside memoized contexts
      "react-hooks/incompatible-library": "off",
      // <img> is intentional in cases where next/image is not suitable
      "@next/next/no-img-element": "warn",
    },
  },
]);

export default eslintConfig;
