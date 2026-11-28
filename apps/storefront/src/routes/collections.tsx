import { notFound, useParams, useSearchParams } from "next/navigation"

import { getCollectionByHandle } from "@lib/data/collections"
import CollectionTemplate from "@modules/collections/templates"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { parseOptionValueIds } from "@lib/util/product-option-filters"
import type { HttpTypes } from "@medusajs/types"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"

type CollectionData = {
  collection: HttpTypes.StoreCollection
  title: string
  description: string
}

async function loadCollection(
  handle: string
): Promise<CollectionData | null> {
  const collection = await getCollectionByHandle(handle).then(
    (collection) => collection
  )

  if (!collection) {
    return null
  }

  return {
    collection,
    title: `${collection.title} | Scaper Choice`,
    description: `${collection.title} collection`,
  }
}

export default function CollectionPage() {
  const params = useParams<{ countryCode: string; handle: string }>()
  const searchParams = useSearchParams()
  const sortBy = searchParams.get("sortBy") as SortOptions | undefined
  const page = searchParams.get("page") ?? undefined
  const optionValueIds = parseOptionValueIds(searchParams)
  const { data, loading } = useAsyncData(
    () => loadCollection(params.handle),
    [params.handle]
  )

  usePageMeta({
    title: data?.title,
    description: data?.description,
  })

  if (loading || data === undefined) return <div className="content-container py-20" />

  if (!data) {
    notFound()
  }

  const { collection } = data

  return (
    <CollectionTemplate
      collection={collection}
      page={page}
      sortBy={sortBy}
      countryCode={params.countryCode}
      optionValueIds={optionValueIds}
    />
  )
}
