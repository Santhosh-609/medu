import { useParams } from "@/lib/router"

import { ProductGridSkeleton } from "@/components/storefront/product-card-skeleton"
import ShopView from "@/components/storefront/shop-view"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import type { HttpTypes } from "@/types/domain"

type ShopData = {
  categories: HttpTypes.StoreProductCategory[]
  products: HttpTypes.StoreProduct[]
  categoryProducts: Record<string, string[]>
}

async function loadShop(countryCode: string): Promise<ShopData> {
  const region = await getRegion(countryCode).catch(() => null)
  if (!region) {
    return { categories: [], products: [], categoryProducts: {} }
  }

  const [categories, { response }] = await Promise.all([
    listCategories({
      fields:
        "id,name,handle,parent_category_id,category_children.id,category_children.name,category_children.handle",
    }).catch(() => []),
    listProducts({
      countryCode,
      queryParams: {
        limit: 100,
        fields:
          "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*categories",
      },
    }).catch(() => ({ response: { products: [], count: 0 } })),
  ])

  // The store API doesn't expose product.categories reliably, so resolve
  // membership through its category_id filter once and reuse it for the pills.
  const categoryEntries = await Promise.all(
    categories.map(async (category) => {
      const { response: categoryResponse } = await listProducts({
        countryCode,
        queryParams: { limit: 100, fields: "id", category_id: [category.id] },
      }).catch(() => ({ response: { products: [] } }))

      return [category.id, categoryResponse.products.map((product) => product.id)]
    })
  )

  return {
    categories,
    products: response.products,
    categoryProducts: Object.fromEntries(categoryEntries),
  }
}

export default function ShopPage() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { data, loading } = useAsyncData(() => loadShop(countryCode), [countryCode])

  usePageMeta({
    title: "Store",
    description: "Explore all products and categories.",
  })

  if (loading || !data) {
    return (
      <div className="content-container py-12">
        <ProductGridSkeleton count={8} />
      </div>
    )
  }

  const { categories, products, categoryProducts } = data

  return (
    <ShopView
      categories={categories}
      products={products}
      categoryProducts={categoryProducts}
    />
  )
}
