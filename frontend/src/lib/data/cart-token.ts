const CART_TOKEN_KEY = "scaper-choice:cart-token"

const storage = (): Storage | null =>
  typeof window === "undefined" ? null : window.localStorage

export const getCartToken = (): string | null => storage()?.getItem(CART_TOKEN_KEY) ?? null

export const setCartToken = (token: string | null | undefined) => {
  const target = storage()
  if (!target) return
  if (token) {
    target.setItem(CART_TOKEN_KEY, token)
  } else {
    target.removeItem(CART_TOKEN_KEY)
  }
}

export const clearCartToken = () => storage()?.removeItem(CART_TOKEN_KEY)

export const cartTokenHeaders = (): Record<string, string> => {
  const token = getCartToken()
  return token ? { "x-medusa-access-token": token } : {}
}
