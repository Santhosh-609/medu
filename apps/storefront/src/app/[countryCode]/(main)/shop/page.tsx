import type { Metadata } from "next"
import { notFound } from "next/navigation"

import CategoryMegaMenu from "@/components/storefront/category-mega-menu"
import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import StoreTemplate from "@modules/store/templates"

export const metadata: Metadata = {
  title: "Shop",
  description: "Explore all products and categories.",
}

export default async function ShopPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const region = await getRegion(countryCode)

  if (!region) notFound()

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

  return (
    <>
      <CategoryMegaMenu categories={categories} products={response.products} />
      <StoreTemplate currencyCode={region.currency_code} />
    </>
  )
}
