"use client"

import { Heart, Minus, Plus } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import Image from "@/components/ui/image"
import { useParams } from "@/lib/router"
import { useState } from "react"

import { Badge, Button } from "@/components/ui"
import { useCartStore } from "@/context/cart-store"
import { useWishlist } from "@/context/use-wishlist"
import { cn } from "@/lib/cn"
import { addCartItem, updateCartItemQuantity } from "@/lib/cart-actions"
import { toastAddedToWishlist, toastError, toastRemovedFromWishlist } from "@/lib/toast"
import {
  PRODUCT_CARD_COPY,
  PRODUCT_CARD_MAX_QUANTITY,
  productCardActionsClass,
  productCartButtonClass,
  productStepperButtonClass,
  productStepperQuantityClass,
  productStockClass,
  productStockDotClass,
  productStepperClass,
} from "@/lib/product-card"
import { productCategory } from "@/lib/product-search"
import { getProductPrice } from "@lib/util/get-product-price"
import { isVariantInStock } from "@lib/util/inventory"
import { productImageUrl } from "@lib/util/product-image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export function badgeOf(product: HttpTypes.StoreProduct) {
  const price = getProductPrice({ product }).cheapestPrice
  if (price && Number(price.percentage_diff) > 0) {
    return { label: `Sale ${price.percentage_diff}%`, variant: "red" as const }
  }
  const tags = product.tags?.map((tag) => tag.value?.toLowerCase()) ?? []
  if (tags.includes("new-arrival") || tags.includes("new")) {
    return { label: "New", variant: "green" as const }
  }
  if (tags.includes("bestseller")) {
    return { label: "Bestseller", variant: "blue" as const }
  }
  return null
}

export default function ProductCard({
  product,
  priority = false,
}: {
  product: HttpTypes.StoreProduct
  priority?: boolean
}) {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { has, toggle } = useWishlist()
  const { lineForVariant } = useCartStore()
  const [busy, setBusy] = useState(false)

  const price = getProductPrice({ product }).cheapestPrice
  const badge = badgeOf(product)
  const wished = has(product.id)
  const images = product.images ?? []
  const thumbnail = productImageUrl(product)
  const secondImage = images[1]?.url
  const inStock = product.variants?.some((variant) => isVariantInStock(variant)) ?? false

  // The variant this card adds (and whose cart line its stepper mirrors).
  const addVariant =
    product.variants?.find((item) => isVariantInStock(item)) ?? product.variants?.[0]
  const cartLine = lineForVariant(addVariant?.id)

  const onAdd = async () => {
    if (!addVariant?.id || busy) return

    setBusy(true)
    try {
      await addCartItem({ variantId: addVariant.id, countryCode })
    } catch {
      toastError()
    } finally {
      setBusy(false)
    }
  }

  const changeQuantity = async (next: number) => {
    if (!cartLine || busy || next > PRODUCT_CARD_MAX_QUANTITY) return

    setBusy(true)
    try {
      await updateCartItemQuantity(cartLine.lineId, next)
    } catch {
      toastError()
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="group/card relative flex h-full flex-col rounded-card bg-surface p-1.5 shadow-float transition-all duration-200 hover:-translate-y-0.5 hover:shadow-float-hover">
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="relative block aspect-square w-full overflow-hidden rounded-media bg-[#f4f4f2]"
        aria-label={product.title}
      >
        {thumbnail && (
          <Image
            src={thumbnail}
            alt={product.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 20vw"
            className="object-cover mix-blend-multiply transition-all duration-[900ms] group-hover/card:scale-105 group-hover/card:opacity-0"
          />
        )}
        {secondImage && (
          <Image
            src={secondImage}
            alt=""
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 20vw"
            className="object-cover mix-blend-multiply opacity-0 transition-all duration-[900ms] group-hover/card:scale-105 group-hover/card:opacity-100"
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
        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={wished}
        onClick={() => {
          toggle({
            id: product.id,
            handle: product.handle,
            title: product.title,
            thumbnail,
            price: price?.calculated_price,
          })
          if (wished) {
            toastRemovedFromWishlist(product.title)
          } else {
            toastAddedToWishlist(product.title)
          }
        }}
        className={cn(
          "absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-circle bg-surface/95 shadow-key transition-colors hover:text-blue",
          wished ? "text-blue" : "text-ink-2",
        )}
      >
        <Heart className={cn("size-[17px]", wished && "fill-current")} />
      </button>

      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-3 sm:px-3">
        {productCategory(product) && (
          <p className="font-body text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">
            {productCategory(product)}
          </p>
        )}
        <LocalizedClientLink href={`/products/${product.handle}`}>
          <h3 className="mt-1 line-clamp-2 min-h-[38px] font-body text-sm font-bold leading-[1.38] text-ink transition-colors hover:text-blue">
            {product.title}
          </h3>
        </LocalizedClientLink>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-lg font-bold tracking-[-0.015em] text-ink">
            {price?.calculated_price ?? "—"}
          </span>
          {price && Number(price.percentage_diff) > 0 && (
            <span className="text-xs text-slate line-through">{price.original_price}</span>
          )}
        </div>

        <div className={productCardActionsClass()}>
          <span className={productStockClass(inStock)}>
            <span className={productStockDotClass(inStock)} aria-hidden />
            {inStock ? PRODUCT_CARD_COPY.inStock : PRODUCT_CARD_COPY.outOfStock}
          </span>

          {cartLine ? (
            <div className={productStepperClass()}>
              <Button
                variant="ghost"
                size="icon-sm"
                shape="pill"
                aria-label={PRODUCT_CARD_COPY.decrease}
                disabled={busy}
                onClick={() => changeQuantity(cartLine.quantity - 1)}
                className={productStepperButtonClass()}
              >
                <Minus />
              </Button>
              <span className={productStepperQuantityClass()} aria-live="polite">
                {cartLine.quantity}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                shape="pill"
                aria-label={PRODUCT_CARD_COPY.increase}
                disabled={busy || cartLine.quantity >= PRODUCT_CARD_MAX_QUANTITY}
                onClick={() => changeQuantity(cartLine.quantity + 1)}
                className={productStepperButtonClass()}
              >
                <Plus />
              </Button>
            </div>
          ) : (
            <Button
              variant="primary"
              size="sm"
              shape="pill"
              disabled={!inStock || busy}
              onClick={onAdd}
              className={productCartButtonClass()}
            >
              {busy ? (
                PRODUCT_CARD_COPY.adding
              ) : (
                <>
                  <Plus className="size-3.5" />
                  {PRODUCT_CARD_COPY.add}
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
