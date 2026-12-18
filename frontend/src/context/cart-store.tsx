"use client"

import { useEffect, useMemo, useSyncExternalStore } from "react"

import { onRevalidate } from "@/lib/cache"
import { retrieveCart } from "@lib/data/cart"
import { CART_UPDATED_EVENT } from "@lib/util/cart-events"

export type CartLineInfo = {
  lineId: string
  quantity: number
}

export type CartStoreValue = {
  /** Cart lines keyed by variant id. */
  lines: Record<string, CartLineInfo>
  /** The line for a variant, or null when it isn't in the cart. */
  lineForVariant: (variantId?: string | null) => CartLineInfo | null
  /** Re-fetch the cart lines now. */
  refresh: () => void
}

/**
 * Central cart state for cards across the storefront (product cards,
 * wishlist): which variant is in the cart and in what quantity, so an
 * item added anywhere immediately shows its stepper everywhere.
 *
 * The cart itself stays server-owned — this only mirrors its lines.
 * Guests resolve it through the stored cart token (localStorage) and
 * signed-in customers through the account-linked cart (transferred at
 * login); either way the same line map applies.
 *
 * Implemented as a tiny external store (not React context) so state
 * survives dev-server HMR module reloads, where duplicated context
 * instances can leave cards reading stale/empty cart state.
 */
let linesState: Record<string, CartLineInfo> = {}
const listeners = new Set<() => void>()

function setLines(next: Record<string, CartLineInfo>) {
  linesState = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return linesState
}

export function refreshCartLines() {
  void retrieveCart()
    .then((cart) => {
      if (!cart) {
        setLines({})
        return
      }
      const next: Record<string, CartLineInfo> = {}
      cart.items?.forEach((line) => {
        if (line.variant_id) {
          next[line.variant_id] = {
            lineId: line.id,
            quantity: line.quantity,
          }
        }
      })
      setLines(next)
    })
    .catch(() => undefined)
}

/** Cart lines for cards; empty until the provider's first fetch lands. */
export function useCartStore(): CartStoreValue {
  const lines = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  return useMemo<CartStoreValue>(
    () => ({
      lines,
      lineForVariant: (variantId) => (variantId && lines[variantId]) || null,
      refresh: refreshCartLines,
    }),
    [lines],
  )
}

/** Starts cart syncing (initial fetch + mutation listeners) once. */
export function CartStoreProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    refreshCartLines()
    const onCartEvent = () => refreshCartLines()
    window.addEventListener("frontend:cart-changed", onCartEvent)
    window.addEventListener(CART_UPDATED_EVENT, onCartEvent)
    const unsubscribe = onRevalidate(onCartEvent)
    return () => {
      window.removeEventListener("frontend:cart-changed", onCartEvent)
      window.removeEventListener(CART_UPDATED_EVENT, onCartEvent)
      unsubscribe()
    }
  }, [])

  return <>{children}</>
}
