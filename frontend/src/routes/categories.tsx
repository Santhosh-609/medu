import { notFound, useParams, useSearchParams } from "next/navigation"

import { getCategoryByHandle } from "@lib/data/categories"
import CategoryTemplate from "@modules/categories/templates"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { parseOptionValueIds } from "@lib/util/product-option-filters"
import type { HttpTypes } from "@medusajs/types"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"

type CategoryData = {
  productCategory: HttpTypes.StoreProductCategory
  title: string
  description: string
}

async function loadCategory(
  category: string[]
): Promise<CategoryData | null> {
  const productCategory = await getCategoryByHandle(category)

  if (!productCategory) {
    return null
  }

  const title = productCategory.name + " | Scaper Choice"
  const description = productCategory.description ?? `${title} category.`

  return { productCategory, title, description }
}

export default function CategoryPage() {
  const params = useParams<{ countryCode: string; category?: string; "*"?: string }>()
  const searchParams = useSearchParams()
  const categoryParam = params.category ?? params["*"] ?? ""
  const category = categoryParam.split("/")
  const sortBy = searchParams.get("sortBy") as SortOptions | undefined
  const page = searchParams.get("page") ?? undefined
  const optionValueIds = parseOptionValueIds(searchParams)
  const { data, loading } = useAsyncData(
    () => loadCategory(category),
    [categoryParam]
  )

  usePageMeta({
    title: data ? `${data.title} | Scaper Choice` : undefined,
    description: data?.description,
    canonical: data?.productCategory.handle,
  })

  if (loading || data === undefined) return <div className="content-container py-20" />

  if (!data) {
    notFound()
  }

  const { productCategory } = data

  return (
    <CategoryTemplate
      category={productCategory}
      sortBy={sortBy}
      page={page}
      countryCode={params.countryCode}
      optionValueIds={optionValueIds}
    />
  )
}
