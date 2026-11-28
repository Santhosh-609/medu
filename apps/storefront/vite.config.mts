import react from "@vitejs/plugin-react"
import path from "node:path"
import { defineConfig, loadEnv, lazyPlugins } from "vite-plus"

const root = path.resolve(process.cwd())
const src = path.resolve(root, "src")
const shim = (name: string) => path.resolve(src, "vite-shims", name)

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, "")

  // The migrated code keeps the original NEXT_PUBLIC_* environment contract so
  // every data module and component remains identical to the Next.js version.
  const define: Record<string, string> = {}
  for (const key of Object.keys(env)) {
    if (key.startsWith("NEXT_PUBLIC_")) {
      define[`process.env.${key}`] = JSON.stringify(env[key])
    }
  }
  define["process.env.NODE_ENV"] = JSON.stringify(
    mode === "production" ? "production" : "development"
  )

  return {
    plugins: lazyPlugins(() => [
      {
        // The original data modules are marked "use server" for Next.js. In a
        // Vite SPA React would treat them as Server Actions and refuse to call
        // them in the browser, so remove only that directive. All behaviour is
        // provided by the next/* shims.
        name: "strip-use-server-directive",
        enforce: "pre",
        transform(code, id) {
          if (!/\.[jt]sx?($|\?)/.test(id)) return null
          const stripped = code.replace(/^\s*["']use server["'];?\s*$/gm, "")
          return stripped === code ? null : { code: stripped, map: null }
        },
      },
      react(),
    ]),
    define,
    resolve: {
      alias: [
        // Next.js compatibility shims - exact matches only.
        { find: /^next\/link$/, replacement: shim("link.tsx") },
        { find: /^next\/image$/, replacement: shim("image.tsx") },
        { find: /^next\/navigation$/, replacement: shim("navigation.tsx") },
        { find: /^next\/headers$/, replacement: shim("headers.ts") },
        { find: /^next\/cache$/, replacement: shim("cache.ts") },
        { find: /^server-only$/, replacement: shim("empty.ts") },

        // Project path aliases from tsconfig.json.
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
      port: 8001,
      strictPort: true,
      // The original Next.js route handlers run in a small Bun process so
      // their `next/*` imports resolve through tsconfig paths.
      proxy: {
        "/api": "http://localhost:8002",
        "/ucp": "http://localhost:8002",
        "/.well-known": "http://localhost:8002",
        "/buy": "http://localhost:8002",
        "/llms.txt": "http://localhost:8002",
        "/sitemap.xml": "http://localhost:8002",
        "/robots.txt": "http://localhost:8002",
        "/cart/add": "http://localhost:8002",
        "/cart/resume": "http://localhost:8002",
        "^/products/[^/]+\\.md$": "http://localhost:8002",
      },
    },
    preview: {
      host: "0.0.0.0",
      port: 8001,
      strictPort: true,
    },
    build: {
      outDir: "dist",
      sourcemap: false,
      chunkSizeWarningLimit: 2000,
    },
  }
})
