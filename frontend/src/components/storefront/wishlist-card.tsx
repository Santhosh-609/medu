"use client"

import { Plus } from "lucide-react"
import { useState } from "react"

import { XMark } from "@/components/icons"
import { badgeOf } from "@/components/storefront/product-card"
import Image from "@/components/ui/image"
import { Badge, Button } from "@/components/ui"
import { useWishlist } from "@/context/use-wishlist"
import type { WishlistItem } from "@/context/wishlist-context"
import { cn } from "@/lib/cn"
import { addCartItem } from "@/lib/cart-actions"
import {
  PRODUCT_CARD_COPY,
  productCardActionsClass,
  productCartButtonClass,
  productStockClass,
  productStockDotClass,
} from "@/lib/product-card"
import { productCategory } from "@/lib/product-search"
import { WISHLIST_COPY, wishlistRemoveLabel } from "@/lib/wishlist"
import { useParams } from "@/lib/router"
import { getProductPrice } from "@lib/util/get-product-price"
import { isVariantInStock } from "@lib/util/inventory"
import { productImageUrl } from "@lib/util/product-image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import type { HttpTypes } from "@/types/domain"

/**
 * Wishlist entry styled after the product card: stock status, pricing,
 * a move-to-cart action and a remove button, all from the shared
 * product-card tokens/copy so the two cards never drift apart.
 *
 * `product` is the freshly fetched product (live price/stock); the
 * stored wishlist snapshot is the fallback while it loads or if the
 * fetch fails.
 */
export default function WishlistCard({
  item,
  product,
}: {
  item: WishlistItem
  product?: HttpTypes.StoreProduct | null
}) {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { remove } = useWishlist()
  const [busy, setBusy] = useState(false)

  const price = product ? getProductPrice({ product }).cheapestPrice : null
  const badge = product ? badgeOf(product) : null
  const inStock = product?.variants?.some((variant) => isVariantInStock(variant)) ?? false
  const thumbnail = (product && productImageUrl(product)) || item.thumbnail
  const title = product?.title ?? item.title

  const onMoveToCart = async () => {
    const variant =
      product?.variants?.find((item) => isVariantInStock(item)) ?? product?.variants?.[0]
    if (!variant?.id || busy) return

    setBusy(true)
    try {
      await addCartItem({ variantId: variant.id, countryCode })
      remove(item.id)
    } catch {
      setBusy(false)
    }
  }

  return (
    <article className="group/card relative flex h-full flex-col rounded-card bg-surface p-1.5 shadow-float transition-all duration-200 hover:-translate-y-0.5 hover:shadow-float-hover">
      <LocalizedClientLink
        href={`/products/${item.handle}`}
        className="relative block aspect-square w-full overflow-hidden rounded-media bg-well"
        aria-label={title}
      >
        {thumbnail && (
          <Image
            src={thumbnail}
            alt={title}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 20vw"
            className="object-cover mix-blend-multiply transition-transform duration-[900ms] group-hover/card:scale-105"
          />
        )}
        {badge && (
          <span className="absolute left-3 top-3 z-10">
            <Badge variant={badge.variant} size="xs">
              {badge.label}
            </Badge>
          </span>
        )}
      </LocalizedClientLink>

      <button
        type="button"
        aria-label={wishlistRemoveLabel(title)}
        onClick={() => remove(item.id)}
        className="absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-circle bg-surface/95 text-ink-2 shadow-key transition-colors hover:text-danger"
      >
        <XMark className="size-[17px]" />
      </button>

      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-3 sm:px-3">
        {product && productCategory(product) && (
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">
            {productCategory(product)}
          </p>
        )}
        <LocalizedClientLink href={`/products/${item.handle}`}>
          <h3 className="mt-1 line-clamp-2 min-h-[38px] font-body text-sm font-bold leading-[1.38] text-ink transition-colors hover:text-blue">
            {title}
          </h3>
        </LocalizedClientLink>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-lg font-bold tracking-[-0.015em] text-ink">
            {price?.calculated_price ?? item.price ?? "—"}
          </span>
          {price && Number(price.percentage_diff) > 0 && (
            <span className="text-xs text-slate line-through">{price.original_price}</span>
          )}
        </div>

        <div className={productCardActionsClass()}>
          <span
            className={cn(productStockClass(inStock), !product && "invisible")}
            aria-hidden={!product}
          >
            <span className={productStockDotClass(inStock)} aria-hidden />
            {inStock ? PRODUCT_CARD_COPY.inStock : PRODUCT_CARD_COPY.outOfStock}
          </span>

          <Button
            variant="primary"
            size="sm"
            shape="pill"
            disabled={!product || !inStock || busy}
            onClick={onMoveToCart}
            className={productCartButtonClass()}
          >
            {busy ? (
              WISHLIST_COPY.movingToCart
            ) : (
              <>
                <Plus className="size-3.5" />
                {WISHLIST_COPY.moveToCart}
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  )
}
