import { getCartToken, setCartToken, clearCartToken } from "./cart-token"

const readCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null
  const prefix = `${name}=`
  const entry = document.cookie.split("; ").find((item) => item.startsWith(prefix))
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : null
}

const writeCookie = (name: string, value: string, maxAge: number) => {
  if (typeof document === "undefined") return
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`
}

const deleteCookie = (name: string) => writeCookie(name, "", -1)

/** Minimal browser cookie API matching the shape used by migrated code. */
export const cookies = async () => ({
  get: (name: string) => {
    const value = readCookie(name)
    return value === null ? undefined : { name, value }
  },
  set: (
    name: string,
    value: string,
    options?: { maxAge?: number; httpOnly?: boolean; sameSite?: string; secure?: boolean }
  ) => {
    writeCookie(name, value, options?.maxAge ?? 60 * 60 * 24 * 7)
  },
})

export const getAuthHeaders = async (): Promise<{ authorization: string } | Record<string, never>> => {
  const token = readCookie("_medusa_jwt")
  return token ? { authorization: `Bearer ${token}` } : {}
}

export const getCacheTag = async (_tag: string): Promise<string> => ""

export const getCacheOptions = async (_tag: string): Promise<Record<string, never>> => ({})

export const setAuthToken = async (token: string) => {
  writeCookie("_medusa_jwt", token, 60 * 60 * 24 * 7)
}

export const removeAuthToken = async () => {
  deleteCookie("_medusa_jwt")
}

export type PendingCustomer = {
  email: string
  first_name?: string
  last_name?: string
  phone?: string
}

export const setPendingCustomer = async (customer: PendingCustomer) => {
  writeCookie("_medusa_pending_customer", JSON.stringify(customer), 60 * 60 * 24)
}

export const getPendingCustomer = async (): Promise<PendingCustomer | null> => {
  const value = readCookie("_medusa_pending_customer")
  if (!value) return null
  try {
    return JSON.parse(value) as PendingCustomer
  } catch {
    return null
  }
}

export const removePendingCustomer = async () => {
  deleteCookie("_medusa_pending_customer")
}

export const getCartId = async () => getCartToken() ?? undefined

export const setCartId = async (cartId: string) => setCartToken(cartId)

export const removeCartId = async () => clearCartToken()
