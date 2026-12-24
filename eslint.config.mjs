import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";
const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });
const config = [
  { ignores: [".next/**", ".netlify/**", "node_modules/**", "public/gemat-runtime/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Camera and microphone permissions are set per document in next.config.ts, so pages must load in full
  // rather than through client-side navigation.
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
  { files: ["qa/**/*.cjs"], rules: { "@typescript-eslint/no-require-imports": "off" } },
];
export default config;
