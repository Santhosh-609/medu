import { handleEndpoint } from "./endpoints"

const apiPort = 8002

Bun.serve({
  port: apiPort,
  fetch: async (request) =>
    (await handleEndpoint(request)) ?? new Response("Not found", { status: 404 }),
})

console.log(`Endpoint server listening on http://localhost:${apiPort}`)

const vite = Bun.spawn(
  ["bun", "run", "vp", "dev", "--host", "0.0.0.0", "--port", "8000"],
  { stdio: ["inherit", "inherit", "inherit"] }
)

await vite.exited
