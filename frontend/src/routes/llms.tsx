import { useAsyncData } from "@/lib/use-async"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { STORE_NAME } from "@lib/util/site"
import { useLocation } from "react-router-dom"

async function loadLlms(origin: string) {
  const [categories, { collections }] = await Promise.all([
    listCategories({ fields: "name,handle,parent_category_id", limit: 50 }),
    listCollections({ fields: "title,handle", limit: "50" }),
  ])

  const links = [
    ...categories
      .filter((c) => !c.parent_category_id)
      .map((c) => `- [${c.name}](${origin}/categories/${c.handle})`),
    ...collections.map((c) => `- [${c.title}](${origin}/collections/${c.handle})`),
  ]

  return `# ${STORE_NAME}

> Online store. Ships across India. Prices in INR.

URLs start at the site root, for example \`${origin}\`.

## Shop
- [All products](${origin}/store)
${links.join("\n")}
- Search: ${origin}/search?q={query}

## Policies
- [Shipping information](${origin}/shipping)
- [Return policy](${origin}/returns)
- [Terms of service](${origin}/terms)
- [Privacy policy](${origin}/privacy)
- [Contact](${origin}/contact)

## Discovery
- [Sitemap](${origin}/sitemap.xml)
`
}

export default function Llms() {
  const location = useLocation()
  const origin = new URL(location.pathname, window.location.origin).origin
  const { data, loading } = useAsyncData(() => loadLlms(origin), [origin])

  if (loading || data === undefined) return <div className="content-container py-20" />

  return <pre className="content-container py-12 whitespace-pre-wrap text-sm">{data}</pre>
}
