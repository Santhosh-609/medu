import ProductCard from "@/components/storefront/product-card"
import { useAsyncData } from "@/lib/use-async"
import { HttpTypes } from "@medusajs/types"

/** Kept as the product-grid entry point used by Medusa's paginated grids,
 *  now delegating to the single shared Scaper Choice product card. */
async function loadProductPreview({ product }: { product: HttpTypes.StoreProduct }) {
  return { product }
}

export default function ProductPreview(props: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { data } = useAsyncData(() => loadProductPreview(props), [props.product.id])

  if (data === undefined) {
    return null
  }

  const { product } = data

  return <ProductCard product={product} />
}
