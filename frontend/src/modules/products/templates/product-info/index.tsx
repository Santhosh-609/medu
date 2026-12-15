"use client"

import { Heart, Share2 } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import { useEffect, useRef, useState } from "react"

import { IconButton } from "@/components/ui"
import { useWishlist } from "@/context/use-wishlist"
import { cn } from "@/lib/cn"
import { productCategory } from "@/lib/product-search"
import {
  PRODUCT_COPY,
  productCategoryPillClass,
  productIconButtonClass,
} from "@/lib/product"
import { productImageUrl } from "@lib/util/product-image"
import { getProductPrice } from "@lib/util/get-product-price"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  const { has, toggle } = useWishlist()
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const wished = has(product.id)
  const category = productCategory(product)

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title: product.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // User cancelled the share sheet; nothing else to do.
    }
  }

  return (
    <div id="product-info" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {category && <span className={productCategoryPillClass()}>{category}</span>}

        <div className="ml-auto flex items-center gap-2">
          <IconButton
            type="button"
            variant="outline"
            aria-label={PRODUCT_COPY.share}
            onClick={share}
            className={productIconButtonClass()}
          >
            <Share2 className="size-[18px]" aria-hidden />
          </IconButton>
          <IconButton
            type="button"
            variant="outline"
            aria-label={
              wished ? PRODUCT_COPY.wishlistRemove : PRODUCT_COPY.wishlistAdd
            }
            aria-pressed={wished}
            onClick={() =>
              toggle({
                id: product.id,
                handle: product.handle,
                title: product.title,
                thumbnail: productImageUrl(product),
                price: getProductPrice({ product }).cheapestPrice?.calculated_price,
              })
            }
            className={cn(productIconButtonClass(), wished && "text-blue")}
          >
            <Heart
              className={cn("size-[18px]", wished && "fill-current")}
              aria-hidden
            />
          </IconButton>
        </div>
      </div>

      {copied && (
        <p className="font-body text-xs font-semibold text-success" role="status">
          {PRODUCT_COPY.copied}
        </p>
      )}

      <h1
        className="font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[40px]"
        data-testid="product-title"
      >
        {product.title}
      </h1>

      {product.description && (
        <p
          className="whitespace-pre-line font-body text-sm leading-relaxed text-ink-2"
          data-testid="product-description"
        >
          {product.description}
        </p>
      )}
    </div>
  )
}

export default ProductInfo
