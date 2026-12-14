import type { HttpTypes } from "@/types/domain"

/** Shared search copy so the header sheet and the shop field stay identical. */
export const SEARCH_COPY = {
  label: "Search products",
  placeholder: "Search products…",
  noMatches: "No matches",
  popular: "Popular right now",
  open: "Search products",
  close: "Close search",
  pressEsc: "Press Esc to close",
} as const

/** Same suggestions the header sheet shows; the shop field reuses them too. */
export const SEARCH_SUGGESTIONS = [
  { label: "LED Lights", term: "light" },
  { label: "Canister Filters", term: "filter" },
  { label: "Aquasoil", term: "soil" },
  { label: "Planted Tanks", term: "planted" },
  { label: "Nano Tanks", term: "nano" },
  { label: "New in", term: "new" },
] as const

export function productCategory(product: HttpTypes.StoreProduct) {
  return product.categories?.[0]?.name || product.type?.value || "Collection"
}

/** One matching rule used by both the header sheet and the shop grid. */
export function matchesProduct(product: HttpTypes.StoreProduct, term: string) {
  const needle = term.trim().toLowerCase()
  if (!needle) return true

  return `${product.title} ${product.description ?? ""} ${productCategory(product)}`
    .toLowerCase()
    .includes(needle)
}

/**
 * Filter by an optional set of product ids for a category, then by the term.
 * A null id list means "everything"; an empty term means "all matches".
 * The store API doesn't reliably expose `product.categories`, so category
 * membership comes from its `category_id` filter instead.
 */
export function filterProducts(
  products: HttpTypes.StoreProduct[],
  term: string,
  categoryProductIds?: string[] | null
) {
  return products.filter(
    (product) =>
      (!categoryProductIds || categoryProductIds.includes(product.id)) &&
      matchesProduct(product, term)
  )
}
