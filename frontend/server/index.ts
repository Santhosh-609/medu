import path from "node:path"
import { handleEndpoint } from "./endpoints"

const dist = path.resolve(process.cwd(), "dist")
const port = Number(process.env.PORT || 8001)

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
}

const serveFile = async (filePath: string) => {
  const file = Bun.file(filePath)
  if (!(await file.exists())) return null
  const extension = path.extname(filePath).toLowerCase()
  return new Response(file, {
    headers: {
      "Content-Type": contentTypes[extension] ?? "application/octet-stream",
      "Cache-Control": extension === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
    },
  })
}

Bun.serve({
  port,
  async fetch(request) {
    const endpoint = await handleEndpoint(request)
    if (endpoint) return endpoint

    const url = new URL(request.url)
    const pathname = decodeURIComponent(url.pathname)
    const asset = path.join(dist, pathname)

    // Only serve files that resolve inside dist.
    if (asset.startsWith(dist)) {
      const file = await serveFile(asset)
      if (file) return file
    }

    if (path.extname(pathname)) {
      return new Response("Not found", { status: 404 })
    }

    return (
      (await serveFile(path.join(dist, "index.html"))) ??
      new Response("Storefront build missing. Run `bun run build` first.", { status: 500 })
    )
  },
})

console.log(`Storefront listening on http://localhost:${port}`)
