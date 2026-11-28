import react from "@vitejs/plugin-react"
import path from "node:path"
import { defineConfig, lazyPlugins } from "vite-plus"

const root = path.resolve(process.cwd())
const src = path.resolve(root, "src")

export default defineConfig({
  plugins: lazyPlugins(() => [react()]),
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${src}/` },
      { find: /^@lib\//, replacement: `${src}/lib/` },
      { find: /^@modules\//, replacement: `${src}/modules/` },
      { find: /^@pages\//, replacement: `${src}/pages/` },
      { find: /^types\//, replacement: `${src}/types/` },
      { find: /^styles\//, replacement: `${src}/styles/` },
    ],
  },
  server: {
    host: "0.0.0.0",
    port: 8000,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 8000,
    strictPort: true,
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
  },
})
