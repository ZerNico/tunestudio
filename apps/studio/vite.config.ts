import solid from "@solidjs/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { defineConfig } from "vite";

import { DEV_SERVER_PORT } from "./scripts/dev-port.ts";
import { iconsPlugin } from "./scripts/icons-plugin.ts";
import { licensesPlugin } from "./scripts/licenses/plugin.ts";

export default defineConfig({
  plugins: [
    licensesPlugin(),
    tanstackRouter({ target: "solid", autoCodeSplitting: true }),
    solid(),
    tailwindcss(),
    iconsPlugin(),
  ],
  resolve: { alias: { "~": "/src" } },
  server: {
    port: DEV_SERVER_PORT,
    strictPort: true,
    host: "localhost",
    watch: { ignored: ["**/electron/**", "**/dist-electron/**", "**/e2e/**", "**/release/**"] },
  },
  // Pre-bundling would give the app a second copy of the core apart from the one @ui-sdk/solid loads.
  optimizeDeps: { exclude: ["@ui-sdk/core"] },
  build: { target: "esnext" },
});
