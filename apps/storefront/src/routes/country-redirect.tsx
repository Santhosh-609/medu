import { useAsyncData } from "@/lib/use-async"
import { listRegions } from "@lib/data/regions"
import { Navigate, useLocation } from "react-router-dom"

const DEFAULT_REGION = process.env.NEXT_PUBLIC_DEFAULT_REGION || "dk"

/**
 * Browser equivalent of the original middleware: resolves a country code from
 * the URL (or the configured default) and prefixes paths that lack one.
 */
export default function CountryRedirect() {
  const location = useLocation()
  const { data: regions } = useAsyncData(() => listRegions().catch(() => []), [])

  if (!regions) {
    return <div className="min-h-screen bg-canvas" />
  }

  const codes = new Set<string>()
  regions.forEach((region) => {
    region.countries?.forEach((country) => {
      if (country.iso_2) codes.add(country.iso_2.toLowerCase())
    })
  })

  const firstSegment = location.pathname.split("/")[1]?.toLowerCase()
  const country =
    firstSegment && codes.has(firstSegment)
      ? firstSegment
      : codes.has(DEFAULT_REGION)
        ? DEFAULT_REGION
        : (regions[0]?.countries?.[0]?.iso_2?.toLowerCase() ?? DEFAULT_REGION)

  const target =
    location.pathname === "/" || codes.has(firstSegment)
      ? `/${country}${location.pathname === "/" ? "" : location.pathname}`
      : `/${country}${location.pathname}`

  return <Navigate to={`${target}${location.search}`} replace />
}
