// Client/server replacement for `next/headers`.
// The original storefront used httpOnly cookies; a browser-only SPA cannot set
// those from JavaScript, so the same cookie names are used without httpOnly on
// the client. On the server (Bun endpoints) cookies are tracked per request by
// the endpoint dispatcher and copied into the response. All call sites keep
// their original names and signatures.

type CookieOptions = {
  maxAge?: number
  expires?: Date
  path?: string
  domain?: string
  secure?: boolean
  httpOnly?: boolean
  sameSite?: "strict" | "lax" | "none" | boolean
}

type Cookie = { name: string; value: string }

const isServer = () => typeof document === "undefined"

let serverCookies: Cookie[] = []
let serverHeaders = new Headers()

export const setServerRequest = (headers: Headers) => {
  serverCookies = (headers.get("cookie") ?? "")
    .split("; ")
    .filter(Boolean)
    .map((part) => {
      const index = part.indexOf("=")
      return {
        name: index === -1 ? part : part.slice(0, index),
        value: index === -1 ? "" : part.slice(index + 1),
      }
    })
  serverHeaders = new Headers(headers)
}

export const getServerSetCookies = () =>
  serverCookies.map(({ name, value }) => `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax`)

const read = (): Cookie[] => {
  if (isServer()) return serverCookies
  return document.cookie.split("; ").filter(Boolean).map((part) => {
    const index = part.indexOf("=")
    const name = index === -1 ? part : part.slice(0, index)
    const raw = index === -1 ? "" : part.slice(index + 1)
    let value = raw
    try {
      value = decodeURIComponent(raw)
    } catch {
      // leave as-is
    }
    return { name, value }
  })
}

const write = (name: string, value: string, options: CookieOptions = {}) => {
  if (isServer()) {
    const existing = serverCookies.findIndex((cookie) => cookie.name === name)
    const cookie = { name, value }
    if (existing === -1) serverCookies.push(cookie)
    else serverCookies[existing] = cookie
    return
  }
  const parts = [`${name}=${encodeURIComponent(value)}`, `path=${options.path || "/"}`, "SameSite=Lax"]
  if (options.maxAge !== undefined) parts.push(`max-age=${options.maxAge}`)
  if (options.expires) parts.push(`expires=${options.expires.toUTCString()}`)
  if (options.domain) parts.push(`domain=${options.domain}`)
  if (options.secure) parts.push("secure")
  document.cookie = parts.join("; ")
}

export type CookieStore = {
  get: (name: string) => Cookie | undefined
  getAll: () => Cookie[]
  has: (name: string) => boolean
  set: (name: string, value: string, options?: CookieOptions) => void
  delete: (name: string) => void
}

const store: CookieStore = {
  get: (name) => read().find((cookie) => cookie.name === name),
  getAll: () => read(),
  has: (name) => read().some((cookie) => cookie.name === name),
  set: (name, value, options) => write(name, value, options),
  delete: (name) => write(name, "", { maxAge: -1 }),
}

export const cookies = async (): Promise<CookieStore> => store

export const headers = async (): Promise<Headers> => {
  if (isServer()) return new Headers(serverHeaders)
  const result = new Headers()
  result.set("host", window.location.host)
  result.set("x-forwarded-host", window.location.host)
  result.set("x-forwarded-proto", window.location.protocol.replace(":", ""))
  return result
}
