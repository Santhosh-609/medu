import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { getRegion } from "@lib/data/regions"
import StoreTemplate from "@modules/store/templates"
import { notFound, useParams } from "next/navigation"

async function loadStore(countryCode: string) {
  const region = await getRegion(countryCode)
  return region ?? null
}

export default function StorePage() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { data, loading } = useAsyncData(() => loadStore(countryCode), [countryCode])

  usePageMeta({
    title: "Store",
    description: "Explore all of our products.",
  })

  if (loading || data === undefined) return <div className="content-container py-20" />

  if (!data) {
    notFound()
  }

  return <StoreTemplate currencyCode={data.currency_code} />
}
