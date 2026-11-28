/** The store operates in a single country, so country-prefixed URLs are gone. */
export const DEFAULT_COUNTRY_CODE = "in"

const COUNTRY_PREFIX = /^\/[a-z]{2}(?=\/|\?|$)/

/** Normalize an internal href by removing a legacy two-letter country prefix. */
export function normalizeHref(href: string): string {
  if (!href.startsWith("/")) {
    return href
  }
  return href.replace(COUNTRY_PREFIX, "") || "/"
}

/** Same normalization for absolute URLs used in metadata and generated feeds. */
export function normalizeUrl(value: string): string {
  if (/^https?:\/\//i.test(value)) {
    const url = new URL(value)
    url.pathname = url.pathname.replace(COUNTRY_PREFIX, "") || "/"
    return url.toString()
  }
  return normalizeHref(value)
}
