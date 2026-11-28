import { useAsyncData } from "@/lib/use-async"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { renderProductMarkdown } from "@lib/util/product-markdown"
import { useParams } from "next/navigation"

async function loadMarkdown(countryCode: string, handle: string) {
  const region = await getRegion(countryCode)
  const product = region
    ? await listProducts({ countryCode, queryParams: { handle } })
        .then(({ response }) => response.products[0])
        .catch(() => undefined)
    : undefined

  if (!region || !product) {
    return "# Product not found\n"
  }

  return renderProductMarkdown({
    product,
    region,
    origin: window.location.origin,
    countryCode,
  })
}

export default function Markdown() {
  const { countryCode, handle } = useParams<{ countryCode: string; handle: string }>()
  const { data, loading } = useAsyncData(
    () => loadMarkdown(countryCode, handle),
    [countryCode, handle]
  )

  if (loading || data === undefined) return <div className="content-container py-20" />

  return <pre className="content-container py-12 whitespace-pre-wrap text-sm">{data}</pre>
}
