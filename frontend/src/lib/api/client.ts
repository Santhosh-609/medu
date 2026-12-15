import { getLocaleHeader } from "@lib/util/get-locale-header"
import { cartTokenHeaders } from "@/lib/data/cart-token"

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8001").replace(/\/$/, "")
const STORE_API_KEY = import.meta.env.VITE_STORE_API_KEY || ""

export class ApiError extends Error {
  readonly status: number
  readonly statusText: string
  readonly payload: unknown

  constructor(message: string, status: number, payload: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.statusText = status === 401 ? "Unauthorized" : `Error ${status}`
    this.payload = payload
  }
}

type QueryValue = any
type Query = Record<string, QueryValue>

const buildUrl = (path: string, query?: Query) => {
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`
  if (!query) return url

  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, String(item)))
    } else {
      params.set(key, String(value))
    }
  }
  const search = params.toString()
  return search ? `${url}?${search}` : url
}

type FetchOptions = {
  method?: "GET" | "POST" | "DELETE"
  query?: Query
  queryParams?: Query
  body?: unknown
  headers?: Record<string, string>
  next?: unknown
  cache?: unknown
}

/**
 * Shared in-memory cache for read-only catalogue requests. It both dedupes
 * in-flight calls and keeps a short TTL, so revisiting /shop doesn't hit the
 * API again for the same products. User/cart/order requests are never cached.
 */
type CacheRecord = { promise: Promise<unknown>; expires: number }
const responseCache = new Map<string, CacheRecord>()
const CACHE_TTL_MS = 60_000
const UNCACHEABLE = ["/store/carts", "/store/orders", "/auth/"]

export const clearApiCache = () => responseCache.clear()

const isCacheable = (path: string, method: string, cache?: unknown) =>
  method === "GET" &&
  cache !== "no-store" &&
  !UNCACHEABLE.some((prefix) => path.startsWith(prefix))

const request = async <T>(path: string, options: FetchOptions = {}): Promise<T> => {
  const locale = await getLocaleHeader().catch(() => ({}))
  const localeHeader: Record<string, string> = {}
  const localeValue = (locale as Record<string, string | null>)["x-medusa-locale"]
  if (typeof localeValue === "string") {
    localeHeader["x-medusa-locale"] = localeValue
  }
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...localeHeader,
    ...cartTokenHeaders(),
    ...(STORE_API_KEY ? { "x-publishable-api-key": STORE_API_KEY } : {}),
    ...options.headers,
  }

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json"
  }

  const method = options.method ?? "GET"
  const url = buildUrl(path, options.query ?? options.queryParams)

  const perform = async (): Promise<T> => {
    const response = await fetch(url, {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      credentials: "omit",
    })

    const text = await response.text()
    let payload: unknown = null
    if (text) {
      try {
        payload = JSON.parse(text)
      } catch {
        payload = text
      }
    }

    if (!response.ok) {
      const message =
        typeof payload === "object" && payload !== null && "message" in payload
          ? String((payload as { message: unknown }).message)
          : `Request failed with status ${response.status}`
      throw new ApiError(message, response.status, payload)
    }

    return payload as T
  }

  if (!isCacheable(path, method, options.cache)) {
    return perform()
  }

  const key = `${headers["x-medusa-access-token"] ?? "anon"}:${headers.authorization ?? ""}:${url}`
  const cached = responseCache.get(key)
  if (cached && cached.expires > Date.now()) {
    return cached.promise as Promise<T>
  }

  const promise = perform().catch((error) => {
    responseCache.delete(key)
    throw error
  })
  responseCache.set(key, {
    promise,
    expires: Date.now() + CACHE_TTL_MS,
  })
  return promise as Promise<T>
}

/** Small neutral HTTP facade used by the app's data modules. */
export const api = {
  get: <T = any>(path: string, query?: Query, headers?: Record<string, string>) =>
    request<T>(path, { query, headers }),
  post: <T = any>(path: string, body?: unknown, query?: Query, headers?: Record<string, string>) =>
    request<T>(path, { method: "POST", body, query, headers }),
  delete: <T = any>(path: string, headers?: Record<string, string>) =>
    request<T>(path, { method: "DELETE", headers }),
  fetch: <T = any>(path: string, options?: FetchOptions) => request<T>(path, options),
}

const store = {
  cart: {
    create: (data: unknown, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post("/store/carts", data, undefined, headers),
    update: (id: string, data: unknown, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post(`/store/carts/${id}`, data, undefined, headers),
    retrieve: (id: string, query: Query = {}, headers?: Record<string, string>) =>
      api.get(`/store/carts/${id}`, query, headers),
    addShippingMethod: (id: string, data: unknown, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post(`/store/carts/${id}/shipping-methods`, data, undefined, headers),
    createLineItem: (id: string, data: unknown, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post(`/store/carts/${id}/line-items`, data, undefined, headers),
    updateLineItem: (id: string, lineId: string, data: unknown, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post(`/store/carts/${id}/line-items/${lineId}`, data, undefined, headers),
    deleteLineItem: (id: string, lineId: string, _query: unknown = {}, headers?: Record<string, string>) =>
      api.delete(`/store/carts/${id}/line-items/${lineId}`, headers),
    transferCart: (id: string, _data: unknown = {}, headers?: Record<string, string>) =>
      api.post(`/store/carts/${id}/transfer`, {}, undefined, headers),
    complete: (id: string, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post(`/store/carts/${id}/complete`, {}, undefined, headers),
  },
  customer: {
    retrieve: (_query: unknown = {}, headers?: Record<string, string>) =>
      api.get("/store/customers/me", { fields: "*orders" }, headers),
    update: (data: unknown, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post("/store/customers/me", data, undefined, headers),
    create: (data: unknown, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post("/store/customers", data, undefined, headers),
    createAddress: (data: unknown, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post("/store/customers/me/addresses", data, undefined, headers),
    updateAddress: (id: string, data: unknown, _query: unknown = {}, headers?: Record<string, string>) =>
      api.post(`/store/customers/me/addresses/${id}`, data, undefined, headers),
    deleteAddress: (id: string, headers?: Record<string, string>) =>
      api.delete(`/store/customers/me/addresses/${id}`, headers),
  },
  order: {
    retrieve: (id: string, query: Query = {}, headers?: Record<string, string>) =>
      api.get(`/store/orders/${id}`, query, headers),
    list: (query: Query = {}, headers?: Record<string, string>) =>
      api.get("/store/orders", query, headers),
    requestTransfer: (id: string, data: unknown, query: Query = {}, headers?: Record<string, string>) =>
      api.post(`/store/orders/${id}/transfer`, data, query, headers),
    acceptTransfer: (id: string, data: unknown, query: Query = {}, headers?: Record<string, string>) =>
      api.post(`/store/orders/${id}/transfer/accept`, data, query, headers),
    declineTransfer: (id: string, data: unknown, query: Query = {}, headers?: Record<string, string>) =>
      api.post(`/store/orders/${id}/transfer/decline`, data, query, headers),
  },
  product: {
    list: (query: Query = {}, headers?: Record<string, string>) =>
      api.get("/store/products", query, headers),
  },
  category: {
    list: (query: Query = {}, headers?: Record<string, string>) =>
      api.get("/store/product-categories", query, headers),
  },
  collection: {
    list: (query: Query = {}, headers?: Record<string, string>) =>
      api.get("/store/collections", query, headers),
  },
  payment: {
    createCollection: (
      cartId: string,
      headers?: Record<string, string>
    ) =>
      api.post<{ payment_collection: { id: string } }>(
        "/store/payment-collections",
        { cart_id: cartId },
        undefined,
        headers
      ),
    initiatePaymentSession: (
      collectionId: string,
      data: unknown,
      _query: unknown = {},
      headers?: Record<string, string>
    ) =>
      api.post(
        `/store/payment-collections/${collectionId}/payment-sessions`,
        data,
        undefined,
        headers
      ),
    updatePaymentSession: (
      collectionId: string,
      sessionId: string,
      data: unknown,
      _query: unknown = {},
      headers?: Record<string, string>
    ) =>
      api.post(
        `/store/payment-collections/${collectionId}/payment-sessions/${sessionId}`,
        data,
        undefined,
        headers
      ),
  },
}

const auth = {
  register: async (_actor: string, _provider: string, payload: { email: string; password: string }) => {
    const result = await api.post<{ token?: string }>("/auth/customer/emailpass/register", payload)
    if (!result?.token) throw new Error("Unexpected registration response")
    return result.token
  },
  login: async (_actor: string, _provider: string, payload: { email: string; password: string }) => {
    const result = await api.post<{
      token?: string
      location?: string
      verification_required?: boolean
      verification?: unknown
      mfa_challenge?: unknown
    }>("/auth/customer/emailpass", payload)
    if (result?.location) return { location: result.location }
    if (!result?.token) throw new Error("Unexpected authentication response")
    if (result.verification_required) {
      return { verification_required: true, verification: result.verification, token: result.token }
    }
    if (result.mfa_challenge) {
      return { mfa_required: true, mfa_challenge: result.mfa_challenge, token: result.token }
    }
    return result.token
  },
  logout: async () => {},
  verification: {
    request: (body: unknown, headers?: Record<string, string>) =>
      api.post("/auth/verification/request", body, undefined, headers),
    confirm: (body: unknown, headers?: Record<string, string>) =>
      api.post("/auth/verification/confirm", body, undefined, headers),
  },
}

/** Neutral replacement for the Medusa JS SDK facade used by data modules. */
export const commerce = {
  client: { fetch: api.fetch },
  store,
  auth,
}

export default commerce
