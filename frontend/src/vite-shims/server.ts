// `next/server` replacement used by both the Vite dev middleware and the Bun
// server. It implements only the surface the original route handlers use.

const jsonHeaders = { "content-type": "application/json; charset=utf-8" }

export class NextRequest {
  readonly request: Request
  readonly url: string

  constructor(input: string | URL | Request, init?: RequestInit) {
    if (input instanceof Request) {
      this.request = input
      this.url = input.url
    } else {
      this.request = new Request(String(input), init)
      this.url = String(input)
    }
  }

  get method() {
    return this.request.method
  }

  get headers() {
    return this.request.headers
  }

  get nextUrl() {
    return new URL(this.url)
  }

  get cookies() {
    const header = this.request.headers.get("cookie") ?? ""
    const entries = header
      .split("; ")
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=")
        return {
          name: index === -1 ? part : part.slice(0, index),
          value: index === -1 ? "" : part.slice(index + 1),
        }
      })
    return {
      get: (name: string) => entries.find((entry) => entry.name === name),
      getAll: () => entries,
    }
  }

  json() {
    return this.request.json()
  }

  formData() {
    return this.request.formData()
  }

  text() {
    return this.request.text()
  }
}

export class NextResponse extends Response {
  static json(data: unknown, init?: ResponseInit) {
    return new Response(JSON.stringify(data), {
      ...init,
      headers: { ...jsonHeaders, ...(init?.headers ?? {}) },
    })
  }

  static redirect(url: string | URL, init: number | ResponseInit = 307) {
    const status = typeof init === "number" ? init : init.status ?? 307
    const headers =
      typeof init === "number"
        ? { Location: String(url) }
        : { ...(init.headers as Record<string, string>), Location: String(url) }
    return new Response(null, { status, headers })
  }

  static next() {
    return new Response(null, { status: 200 })
  }

  static rewrite(url: string | URL) {
    return new Response(null, {
      status: 200,
      headers: { "x-rewrite": String(url) },
    })
  }
}
