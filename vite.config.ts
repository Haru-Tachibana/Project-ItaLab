import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // Font files stay separate, so the browser downloads only the characters a page shows.
  build: {
    assetsInlineLimit: (filePath) => (filePath.includes(".woff") ? false : undefined),
    rolldownOptions: {
      output: {
        // Libraries change far less often than the application, so browsers can keep them.
        codeSplitting: {
          groups: [
            {
              name: "drawing",
              test: /node_modules\/(konva|react-konva|react-reconciler|its-fine)\//,
            },
            { name: "react", test: /node_modules\/(react|react-dom|react-router|scheduler)\// },
            { name: "libraries", test: /node_modules\/.*\.(m|c)?js$/ },
          ],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
  },
});
