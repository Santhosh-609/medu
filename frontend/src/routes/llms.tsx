import { useAsyncData } from "@/lib/use-async"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { UCP_MCP_PATH, UCP_REST_BASE_PATH } from "@lib/ucp/ucp"
import { STORE_NAME } from "@lib/util/site"
import { useLocation } from "react-router-dom"

async function loadLlms(origin: string) {
  const [categories, { collections }] = await Promise.all([
    listCategories({ fields: "name,handle,parent_category_id", limit: 50 }),
    listCollections({ fields: "title,handle", limit: "50" }),
  ])

  const base = origin

  const links = [
    ...categories
      .filter((c) => !c.parent_category_id)
      .map((c) => `- [${c.name}](${base}/categories/${c.handle})`),
    ...collections.map((c) => `- [${c.title}](${base}/collections/${c.handle})`),
  ]

  return `# ${STORE_NAME}

> Online store. Ships across India. Prices in INR.

URLs start at the site root, for example \`${base}\`.

## Shop
- [All products](${base}/store)
${links.join("\n")}
- Search: ${base}/search?q={query}

## Buying
- Product pages contain an add-to-cart form that posts \`variant_id\` and \`quantity\` to ${base}/cart/add.
- Preselect a variant with \`?v_id={variant_id}\` on a product URL.
- Append \`.md\` to a product URL (or send \`Accept: text/markdown\`) for a Markdown version with variant IDs, prices and stock.
- Checkout link: ${origin}/buy/{variant_id}:{quantity},{variant_id}:{quantity}
- [Cart](${base}/cart)

## Policies
- [Shipping information](${base}/shipping)
- [Return policy](${base}/returns)
- [Terms of service](${base}/terms)
- [Privacy policy](${base}/privacy)
- [Contact](${base}/contact)

## For agents
- [Sitemap](${origin}/sitemap.xml)
- [UCP profile](${origin}/.well-known/ucp)
- UCP MCP endpoint: ${origin}${UCP_MCP_PATH}
- UCP REST endpoint: ${origin}${UCP_REST_BASE_PATH}
`
}

export default function Llms() {
  const location = useLocation()
  const origin = new URL(location.pathname, window.location.origin).origin
  const { data, loading } = useAsyncData(() => loadLlms(origin), [origin])

  if (loading || data === undefined) return <div className="content-container py-20" />

  return <pre className="content-container py-12 whitespace-pre-wrap text-sm">{data}</pre>
}
