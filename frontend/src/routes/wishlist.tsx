"use client"

import { Heart } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import WishlistCard from "@/components/storefront/wishlist-card"
import { buttonVariants } from "@/components/ui"
import { useCartStore } from "@/context/cart-store"
import { useWishlist } from "@/context/use-wishlist"
import { listProducts } from "@lib/data/products"
import { usePageMeta } from "@/lib/use-page-meta"
import { useParams } from "@/lib/router"
import { STORE_NAME } from "@/lib/util/site"
import { WISHLIST_COPY, wishlistVariant } from "@/lib/wishlist"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import type { HttpTypes } from "@/types/domain"

/** Fields the wishlist card needs for live price and stock status. */
const WISHLIST_PRODUCT_FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*variants.images,*categories,+tags"

export default function WishlistPage() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { items } = useWishlist()
  const [products, setProducts] = useState<Record<string, HttpTypes.StoreProduct>>({})
  const { lineForVariant } = useCartStore()
  const attemptedHandles = useRef<Set<string>>(new Set())

  usePageMeta({
    title: `${WISHLIST_COPY.title} | ${STORE_NAME}`,
    description: WISHLIST_COPY.metaDescription,
  })

  // Refresh price/stock for newly wishlisted handles; the stored
  // snapshot keeps the card useful while this is in flight. Handles are
  // marked attempted only once their fetch settles — marking them up
  // front would let StrictMode's cancelled first pass block the retry,
  // leaving cards stuck without stock/pricing data in dev.
  useEffect(() => {
    const missing = items.filter(
      (item) => !products[item.id] && !attemptedHandles.current.has(item.handle),
    )
    if (missing.length === 0) return

    let cancelled = false
    void Promise.all(
      missing.map((item) =>
        listProducts({
          countryCode,
          queryParams: { handle: item.handle, fields: WISHLIST_PRODUCT_FIELDS },
        })
          .then(({ response }) => ({ handle: item.handle, product: response.products[0] ?? null }))
          .catch(() => ({ handle: item.handle, product: null })),
      ),
    ).then((results) => {
      if (cancelled) return
      results.forEach((result) => attemptedHandles.current.add(result.handle))
      setProducts((prev) => {
        const next = { ...prev }
        results.forEach(({ product }) => {
          if (product) next[product.id] = product
        })
        return next
      })
    })
    return () => {
      cancelled = true
    }
  }, [countryCode, items, products])

  return (
    <div className="content-container py-14 sm:py-20">
      <div className="mb-8 flex items-center gap-3">
        <Heart className="size-7 fill-blue text-blue" />
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {WISHLIST_COPY.title}
        </h1>
        <span className="rounded-circle bg-blue-tint px-2.5 py-1 text-xs font-bold text-blue">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-panel bg-blue-panel p-10 text-center shadow-panel sm:p-16">
          <p className="text-base text-ink-2">{WISHLIST_COPY.emptyMessage}</p>
          <LocalizedClientLink
            href={WISHLIST_COPY.emptyHref}
            className={buttonVariants({ variant: "primary", size: "md", className: "mt-6" })}
          >
            {WISHLIST_COPY.emptyCta}
          </LocalizedClientLink>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const product = products[item.id]
            const variantId = wishlistVariant(product)?.id
            return (
              <WishlistCard
                key={item.id}
                item={item}
                product={product}
                cartLine={lineForVariant(variantId)}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
