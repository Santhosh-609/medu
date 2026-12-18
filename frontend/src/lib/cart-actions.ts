import { api } from "@/lib/api/client"
import { getCartToken, setCartToken } from "@/lib/data/cart-token"
import { getRegion } from "@/lib/data/regions"
import {
  toastAddedToCart,
  toastCartUpdated,
  toastRemovedFromCart,
} from "@/lib/toast"

type CartLine = { id: string; variant_id?: string; quantity: number }
type CartResponse = { cart: { id: string; items?: CartLine[] } }

/** Tells the layout (header count, banners) to reload after a cart change. */
const notifyCartChanged = () =>
  window.dispatchEvent(new Event("frontend:cart-changed"))

async function ensureCart(countryCode: string) {
  const existing = getCartToken()

  if (existing) {
    try {
      await api.get(`/store/carts/${existing}`, { fields: "id" })
      return existing
    } catch {
      // Stale token: fall through and create a fresh cart.
    }
  }

  const region = await getRegion(countryCode)
  if (!region) throw new Error("No region available for this store")

  const { cart } = await api.post<CartResponse>("/store/carts", {
    region_id: region.id,
  })
  setCartToken(cart.id)
  return cart.id
}

/** Adds one unit and returns the new line so the card can show a stepper. */
export async function addCartItem({
  variantId,
  countryCode,
}: {
  variantId: string
  countryCode: string
}) {
  const cartId = await ensureCart(countryCode)
  await api.post(`/store/carts/${cartId}/line-items`, {
    variant_id: variantId,
    quantity: 1,
  })

  // The line-item response is minimal; retrieve the cart to get the line id.
  const { cart } = await api.get<CartResponse>(`/store/carts/${cartId}`, {
    fields: "id,*items",
  })
  const line = cart.items?.find((item) => item.variant_id === variantId)

  notifyCartChanged()
  toastAddedToCart()
  return { lineId: line?.id ?? null, quantity: line?.quantity ?? 1 }
}

/** Updates a line; a quantity of zero removes it and returns null. */
export async function updateCartItemQuantity(
  lineId: string,
  quantity: number
) {
  const cartId = getCartToken()
  if (!cartId) throw new Error("No cart found")

  if (quantity <= 0) {
    await api.delete(`/store/carts/${cartId}/line-items/${lineId}`)
    notifyCartChanged()
    toastRemovedFromCart()
    return null
  }

  await api.post(`/store/carts/${cartId}/line-items/${lineId}`, { quantity })
  notifyCartChanged()
  toastCartUpdated()
  return quantity
}
