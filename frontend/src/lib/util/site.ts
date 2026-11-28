export const STORE_NAME = "Scaper Choice"

export const DEFAULT_COUNTRY_CODE = (
  import.meta.env.VITE_DEFAULT_REGION || "in"
).toLowerCase()

const configuredUrl = () =>
  import.meta.env.VITE_BASE_URL?.replace(/\/$/, "") || undefined

const browserOrigin = () =>
  typeof window === "undefined" ? undefined : window.location.origin

export const getRequestOrigin = (request: Request): string =>
  configuredUrl() || new URL(request.url).origin

/** Origin used for canonical URLs, JSON-LD and OpenGraph data. */
export const getSiteOrigin = async (): Promise<string> =>
  configuredUrl() || browserOrigin() || "http://localhost:8000"

export const listCountryCodes = (
  regions: { countries?: { iso_2?: string | null }[] | null }[]
): string[] =>
  regions.flatMap((region) =>
    (region.countries ?? [])
      .map((country) => country.iso_2?.toLowerCase())
      .filter((code): code is string => Boolean(code))
  )

export const getDefaultCountryCode = (
  regions: { countries?: { iso_2?: string | null }[] | null }[]
) => {
  const codes = listCountryCodes(regions)
  return codes.includes(DEFAULT_COUNTRY_CODE) ? DEFAULT_COUNTRY_CODE : codes[0]
}
