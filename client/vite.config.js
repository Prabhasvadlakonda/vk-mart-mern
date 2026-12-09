import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(projectDir, "..");

export default defineConfig({
  // GitHub Pages project sites are served from /<repo>/. Set VITE_BASE_PATH
  // at build time; local dev and Netlify keep the default "/".
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  server: {
    port: 5173,
    fs: {
      // The static demo imports the shared catalogue seed from ../server.
      allow: [workspaceRoot],
    },
    proxy: {
      "/api": {
        target: "http://localhost:5050",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
