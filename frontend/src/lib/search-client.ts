import { api } from "@/lib/api/client"

export const PRODUCT_INDEX_NAME = "product"

/** Currencies supported by the backend search index. */
export const SEARCH_PRICE_CURRENCIES = ["inr"]

export type PriceField = "min_price" | "max_price" | "original_price" | "on_sale"

export const indexedCurrency = (currencyCode: string) => {
  const code = currencyCode.toLowerCase()
  return SEARCH_PRICE_CURRENCIES.includes(code) ? code : SEARCH_PRICE_CURRENCIES[0]
}

export const priceAttribute = (field: PriceField, currencyCode: string) =>
  `${field}_${indexedCurrency(currencyCode)}`

type SearchRequest = {
  indexName: string
  params: string
}

const parseParam = (params: URLSearchParams, key: string, fallback: number) => {
  const raw = params.get(key)
  const parsed = raw ? Number(raw) : NaN
  return Number.isFinite(parsed) ? parsed : fallback
}

/**
 * Local InstantSearch-compatible client backed by the storefront's search API.
 * It avoids any Medusa-specific SDK or adapter package in the UI layer.
 */
export const searchClient = {
  search: async (requests: SearchRequest[]) => {
    const results = await Promise.all(
      requests.map(async (request) => {
        const params = new URLSearchParams(request.params)
        const query = params.get("query") || ""
        const hitsPerPage = Math.max(parseParam(params, "hitsPerPage", 12), 1)
        const page = Math.max(parseParam(params, "page", 0), 0)

        const response = await api.get<{
          products?: Array<Record<string, unknown>>
          hits?: Array<Record<string, unknown>>
          count?: number
        }>("/store/products", {
          q: query,
          limit: hitsPerPage,
          offset: page * hitsPerPage,
        })

        const hits = response.products ?? response.hits ?? []
        const count = response.count ?? hits.length

        return {
          hits,
          nbHits: count,
          page,
          nbPages: Math.ceil(count / hitsPerPage),
          hitsPerPage,
          facets: {},
          facets_stats: {},
          query,
          params: request.params,
          index: request.indexName,
          processingTimeMS: 0,
        }
      })
    )

    return { results }
  },

  searchForFacetValues: async (requests: unknown[]) =>
    requests.map(() => ({
      facetHits: [],
      exhaustiveFacetsCountReached: true,
      processingTimeMS: 0,
    })),

  clearCache: () => {},
}
