import { useAsyncData } from "@/lib/use-async"
import { HttpTypes } from "@medusajs/types"
import ProductRail from "@modules/home/components/featured-products/product-rail"

async function loadFeaturedProducts({
  collections,
  region,
}: {
  collections: HttpTypes.StoreCollection[]
  region: HttpTypes.StoreRegion
}) {
  return { collections, region }
}

export default function FeaturedProducts(props: {
  collections: HttpTypes.StoreCollection[]
  region: HttpTypes.StoreRegion
}) {
  const { data } = useAsyncData(() => loadFeaturedProducts(props), [
    props.collections?.map((collection) => collection.id).join(","),
    props.region?.id,
  ])

  if (data === undefined) {
    return null
  }

  const { collections, region } = data

  return collections.map((collection) => (
    <li key={collection.id}>
      <ProductRail collection={collection} region={region} />
    </li>
  ))
}
