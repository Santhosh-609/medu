import { sdk } from "@lib/config"
import { getCartId, getAuthHeaders } from "@lib/data/cookies"
import { activateCart, resolveRegion } from "@lib/util/server-cart"
import { NextRequest, NextResponse } from "next/server"

/**
 * Quick-add used by product cards. Keeps the Medusa cart connection intact:
 * it creates or reuses the shopper's cart and stores its id in the same cookie
 * as the rest of the starter.
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      variantId?: string
      quantity?: number
      countryCode?: string
    }

    if (!body.variantId) {
      return NextResponse.json({ error: "Missing variant" }, { status: 400 })
    }

    const resolved = await resolveRegion(body.countryCode)
    if (!resolved) {
      return NextResponse.json({ error: "Unknown region" }, { status: 404 })
    }

    const headers = { ...(await getAuthHeaders()) }
    const quantity = Math.min(Math.max(body.quantity ?? 1, 1), 100)
    const existingCartId = await getCartId()

    const add = async (cartId?: string) => {
      const id =
        cartId ??
        (
          await sdk.store.cart.create(
            { region_id: resolved.region.id },
            undefined,
            headers
          )
        ).cart.id
      await sdk.store.cart.createLineItem(
        id,
        { variant_id: body.variantId!, quantity },
        undefined,
        headers
      )
      return id
    }

    let cartId: string
    try {
      cartId = await add(existingCartId)
    } catch {
      cartId = await add(undefined)
    }

    await activateCart(cartId)

    const { cart } = await sdk.store.cart.retrieve(cartId, undefined, headers)

    return NextResponse.json({ count: cart.items?.length ?? 0 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not add to cart"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
