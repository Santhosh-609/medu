import { useAsyncData } from "@/lib/use-async"
import { getSiteOrigin } from "@lib/util/site"

async function loadRobots() {
  const origin = await getSiteOrigin()

  const config = {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/*/cart",
        "/*/checkout",
        "/*/account",
        "/*/order/",
        "/buy/",
      ],
    },
    sitemap: `${origin}/sitemap.xml`,
  }

  const disallow = config.rules.disallow.map((path) => `Disallow: ${path}`).join("\n")

  return `User-agent: ${config.rules.userAgent}\nAllow: ${config.rules.allow}\n${disallow}\n\nSitemap: ${config.sitemap}\n`
}

export default function Robots() {
  const { data, loading } = useAsyncData(() => loadRobots(), [])

  if (loading || data === undefined) return <div className="content-container py-20" />

  return <pre className="content-container py-12 whitespace-pre-wrap text-sm">{data}</pre>
}
