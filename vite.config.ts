import preact from "@preact/preset-vite";
import { defineConfig } from "vitest/config";

// base "./" keeps every asset URL relative, so the built site works from any folder (GitHub Pages serves it
// from /<repository-name>/).
export default defineConfig({
  base: "./",
  plugins: [preact()],
  build: { target: "es2022", chunkSizeWarningLimit: 1200 },
  test: { environment: "node", include: ["src/**/*.test.ts", "src/**/*.test.tsx"] },
});
