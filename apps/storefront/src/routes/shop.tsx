import { notFound, useParams } from "next/navigation"

import CategoryMegaMenu from "@/components/storefront/category-mega-menu"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import StoreTemplate from "@modules/store/templates"
import type { HttpTypes } from "@medusajs/types"

type ShopData = {
  region: HttpTypes.StoreRegion
  categories: HttpTypes.StoreProductCategory[]
  products: HttpTypes.StoreProduct[]
}

async function loadShop(countryCode: string): Promise<ShopData | null> {
  const region = await getRegion(countryCode)

  if (!region) return null

  const [categories, { response }] = await Promise.all([
    listCategories({
      fields:
        "id,name,handle,parent_category_id,category_children.id,category_children.name,category_children.handle",
    }).catch(() => []),
    listProducts({
      countryCode,
      queryParams: { limit: 30, fields: "*variants.calculated_price,+categories" },
    }).catch(() => ({ response: { products: [], count: 0 } })),
  ])

  return {
    region,
    categories,
    products: response.products,
  }
}

export default function ShopPage() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { data, loading } = useAsyncData(() => loadShop(countryCode), [countryCode])

  usePageMeta({
    title: "Shop",
    description: "Explore all products and categories.",
  })

  if (loading || data === undefined) return <div className="content-container py-20" />

  if (!data) {
    notFound()
  }

  const { region, categories, products } = data

  return (
    <>
      <CategoryMegaMenu categories={categories} products={products} />
      <StoreTemplate currencyCode={region.currency_code} />
    </>
  )
}
