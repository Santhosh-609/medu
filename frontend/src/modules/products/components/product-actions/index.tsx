"use client"

import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { isVariantInStock } from "@lib/util/inventory"
import { HttpTypes } from "@/types/domain"
import { Minus, Plus } from "lucide-react"
import { Badge } from "@/components/ui"
import { productOptionDividerClass } from "@/lib/product"
import { Button } from "@modules/common/components/ui"
import Divider from "@modules/common/components/divider"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { isEqual } from "lodash"
import { useParams, usePathname } from "@/lib/router"
import { FormEvent, useEffect, useMemo, useRef, useState } from "react"
import ProductPrice from "../product-price"
import MobileActions from "./mobile-actions"
import { useRouter } from "@/lib/router"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

const getDefaultVariant = (product: HttpTypes.StoreProduct) =>
  product.variants?.find(isVariantInStock) ?? product.variants?.[0]

export default function ProductActions({
  product,
  disabled,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  // Preselected on the server so the form posts a valid variant without JavaScript.
  // The page is statically rendered, so `?v_id=` is applied after hydration.
  const [options, setOptions] = useState<Record<string, string | undefined>>(
    () => optionsAsKeymap(getDefaultVariant(product)?.options ?? null) ?? {}
  )
  const [isUrlVariantApplied, setIsUrlVariantApplied] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const countryCode = useParams().countryCode as string

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // update the options when a variant is selected
  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  //check if the selected options produce a valid variant
  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const variantId = new URLSearchParams(window.location.search).get("v_id")
    const variant = product.variants?.find((v) => v.id === variantId)
    if (variant) {
      setOptions(optionsAsKeymap(variant.options) ?? {})
    }
    setIsUrlVariantApplied(true)
  }, [product.variants])

  useEffect(() => {
    if (!isUrlVariantApplied) {
      return
    }

    const params = new URLSearchParams(window.location.search)
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString())
  }, [selectedVariant, isValidVariant, isUrlVariantApplied])

  const inStock = useMemo(
    () => isVariantInStock(selectedVariant),
    [selectedVariant]
  )

  // Backorder / unmanaged variants allow a sensible default; otherwise cap at
  // what is actually available so the stepper never offers an invalid amount.
  const maxQuantity = useMemo(() => {
    const variant = selectedVariant
    if (!variant || !variant.manage_inventory || variant.allow_backorder) {
      return 10
    }
    return Math.max(1, variant.inventory_quantity ?? 1)
  }, [selectedVariant])

  useEffect(() => {
    setQuantity((current) => Math.min(Math.max(current, 1), maxQuantity))
  }, [maxQuantity])

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)

    await addToCart({
      variantId: selectedVariant.id,
      quantity,
      countryCode,
    })
    notifyCartUpdated()

    setIsAdding(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void handleAddToCart()
  }

  return (
    <>
      <div
        ref={actionsRef}
        className="flex flex-col gap-5 rounded-card border border-line/70 bg-surface p-5 shadow-float sm:p-6"
      >
        <form
          method="post"
          action="/cart/add"
          onSubmit={handleSubmit}
          className="flex flex-col gap-5"
          {...{
            toolname: "add_to_cart",
            tooldescription:
              "Add the selected product variant to the shopping cart",
          }}
        >
          <input type="hidden" name="product_id" value={product.id} />
          <input
            type="hidden"
            name="variant_id"
            value={isValidVariant ? selectedVariant?.id ?? "" : ""}
          />
          <input type="hidden" name="quantity" value={quantity} />

          {(product.variants?.length ?? 0) > 1 && (
            <div className="flex flex-col">
              <div className="flex flex-col gap-6">
                {(product.options || []).map((option) => (
                  <OptionSelect
                    key={option.id}
                    option={option}
                    current={options[option.id]}
                    updateOption={setOptionValue}
                    title={option.title ?? ""}
                    name={`options[${option.id}]`}
                    data-testid="product-options"
                    disabled={!!disabled || isAdding}
                  />
                ))}
              </div>
              <div className={productOptionDividerClass()}>
                <Divider />
              </div>
            </div>
          )}

          <ProductPrice product={product} variant={selectedVariant} />

          {selectedVariant && isValidVariant && (
            <Badge
              variant={inStock ? "green" : "red"}
              size="sm"
              className="self-start"
              data-testid="product-availability"
            >
              {inStock ? "In stock" : "Out of stock"}
            </Badge>
          )}

          <div className="flex flex-col gap-3">
            <span className="font-body text-[11px] font-bold uppercase tracking-[0.12em] text-slate">
              Quantity
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-field border border-line bg-well shadow-sink">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  disabled={quantity <= 1}
                  className="flex size-12 items-center justify-center text-ink transition-colors hover:text-blue disabled:opacity-40"
                >
                  <Minus className="size-4" aria-hidden />
                </button>
                <span
                  className="w-9 text-center font-body text-sm font-bold tabular-nums text-ink"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() =>
                    setQuantity((current) => Math.min(maxQuantity, current + 1))
                  }
                  disabled={quantity >= maxQuantity}
                  className="flex size-12 items-center justify-center text-ink transition-colors hover:text-blue disabled:opacity-40"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              </div>

              <Button
                type="submit"
                disabled={
                  !inStock ||
                  !selectedVariant ||
                  !!disabled ||
                  isAdding ||
                  !isValidVariant
                }
                variant={
                  inStock && !!selectedVariant && isValidVariant
                    ? "primary"
                    : "secondary"
                }
                className="h-12 min-w-44 flex-1"
                isLoading={isAdding}
                data-testid="add-product-button"
              >
                {!selectedVariant
                  ? "Select variant"
                  : !inStock || !isValidVariant
                  ? "Out of stock"
                  : "Add to cart"}
              </Button>
            </div>
          </div>
        </form>
      </div>

      <MobileActions
        product={product}
        variant={selectedVariant}
        options={options}
        updateOptions={setOptionValue}
        inStock={inStock}
        handleAddToCart={handleAddToCart}
        isAdding={isAdding}
        show={!inView}
        optionsDisabled={!!disabled || isAdding}
      />
    </>
  )
}
