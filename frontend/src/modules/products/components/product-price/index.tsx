import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@/types/domain"
import { PRODUCT_COPY } from "@/lib/product"

export default function ProductPrice({
  product,
  variant,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
}) {
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = variant ? variantPrice : cheapestPrice

  if (!selectedPrice) {
    return <div className="block h-9 w-32 animate-pulse bg-well" />
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-baseline gap-2">
        <span
          className="font-display text-2xl font-bold tracking-[-0.02em] text-ink"
          data-testid="product-price"
          data-value={selectedPrice.calculated_price_number}
        >
          {!variant && "From "}
          {selectedPrice.calculated_price}
        </span>
        {selectedPrice.price_type === "sale" && (
          <>
            <span
              className="text-sm text-slate line-through"
              data-testid="original-product-price"
              data-value={selectedPrice.original_price_number}
            >
              {selectedPrice.original_price}
            </span>
            <span className="rounded-circle bg-blue-tint px-2 py-1 font-body text-[11px] font-bold text-blue">
              {selectedPrice.percentage_diff}% off
            </span>
          </>
        )}
      </div>
      <span className="font-body text-xs text-slate">
        {PRODUCT_COPY.taxIncluded}
      </span>
    </div>
  )
}
