"use client"

import { Heart, Plus } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import Image from "@/components/ui/image"
import { useParams } from "@/lib/router"
import { useState } from "react"

import { Badge, buttonVariants } from "@/components/ui"
import { useWishlist } from "@/context/use-wishlist"
import { cn } from "@/lib/cn"
import { getProductPrice } from "@lib/util/get-product-price"
import { productImageUrl } from "@lib/util/product-image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

function categoryOf(product: HttpTypes.StoreProduct) {
  return product.categories?.[0]?.name || product.type?.value || "Collection"
}

function badgeOf(product: HttpTypes.StoreProduct) {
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
  const [added, setAdded] = useState(false)
  const [adding, setAdding] = useState(false)
  const price = getProductPrice({ product }).cheapestPrice
  const badge = badgeOf(product)
  const wished = has(product.id)
  const images = product.images ?? []
  const thumbnail = productImageUrl(product)
  const secondImage = images[1]?.url

  const onAdd = async () => {
    const variantId =
      product.variants?.find(
        (variant) => (variant as { saleable?: boolean }).saleable
      )?.id ?? product.variants?.[0]?.id
    if (!variantId || adding) return
    setAdding(true)
    try {
      const response = await fetch("/api/cart/add", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ variantId, quantity: 1, countryCode }),
      })
      if (response.ok) {
        setAdded(true)
        window.setTimeout(() => setAdded(false), 1800)
      }
    } finally {
      setAdding(false)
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
        onClick={() =>
          toggle({
            id: product.id,
            handle: product.handle,
            title: product.title,
            thumbnail,
            price: price?.calculated_price,
          })
        }
        className={cn(
          "absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-circle bg-surface/95 shadow-key transition-colors hover:text-blue",
          wished ? "text-blue" : "text-ink-2"
        )}
      >
        <Heart className={cn("size-[17px]", wished && "fill-current")} />
      </button>

      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-3 sm:px-3">
        <p className="font-body text-[11px] font-semibold uppercase tracking-[0.12em] text-slate">
          {categoryOf(product)}
        </p>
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
            <span className="text-xs text-slate line-through">
              {price.original_price}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
          <LocalizedClientLink
            href={`/products/${product.handle}`}
            className="font-body text-xs font-semibold text-ink-2 hover:text-blue"
          >
            View details
          </LocalizedClientLink>
          <button
            type="button"
            onClick={onAdd}
            disabled={adding}
            className={buttonVariants({
              variant: added ? "soft" : "primary",
              size: "sm",
              shape: "pill",
              className: "px-4 text-xs",
            })}
          >
            {added ? "Added" : (
              <>
                <Plus className="size-3.5" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
