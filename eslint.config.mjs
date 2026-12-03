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
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // Three.js scenes update geometry buffers and object transforms
    // imperatively inside useFrame — the one place React's immutability
    // rule has no bearing. Everything else in these files is still linted.
    files: ["src/components/three/scenes/**"],
    rules: { "react-hooks/immutability": "off" },
  },
]);

export default eslintConfig;
