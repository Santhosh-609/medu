"use client"

import { ArrowRight, Search, X } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import Image from "@/components/ui/image"
import Link from "@/components/ui/link"
import { useParams } from "@/lib/router"
import { useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"

import SearchField from "@/components/storefront/search-field"
import { buttonVariants, IconButton } from "@/components/ui"
import { cn } from "@/lib/cn"
import {
  filterProducts,
  productCategory,
  SEARCH_COPY,
  SEARCH_SUGGESTIONS,
} from "@/lib/product-search"
import { getProductPrice } from "@lib/util/get-product-price"
import { productImageUrl } from "@lib/util/product-image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Search icon + full-screen search sheet.
 * UI and behaviour are ported from scapers_choice: auto-focus, popular chips,
 * six-result cap, Escape to close (without clearing), close button clears.
 * Data comes from Medusa products so the store connection stays intact.
 */
export default function SearchMenu({
  products,
  triggerClassName,
}: {
  products: HttpTypes.StoreProduct[]
  triggerClassName?: string
}) {
  const { countryCode } = useParams<{ countryCode: string }>()
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")

  const results = useMemo(
    () => filterProducts(products, query).slice(0, 6),
    [products, query]
  )

  useEffect(() => {
    if (!searchOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSearchOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [searchOpen])

  const closeSearch = () => {
    setSearchOpen(false)
    setQuery("")
  }

  return (
    <>
      <IconButton
        type="button"
        aria-label="Search products"
        data-testid="nav-search-button"
        onClick={() => setSearchOpen(true)}
        className={cn(
          "border-0 bg-well text-ink hover:bg-well/80",
          triggerClassName
        )}
      >
        <Search className="size-[18px]" aria-hidden />
      </IconButton>

      {searchOpen && typeof document !== "undefined" && createPortal(
        <div
          className="search-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSearchOpen(false)
          }}
        >
          <div className="search-inner">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Search
              </h2>
              <IconButton
                type="button"
                aria-label="Close search"
                onClick={closeSearch}
                className="border-line bg-surface"
              >
                <X className="size-5" aria-hidden />
              </IconButton>
            </div>

            <SearchField
              value={query}
              onChange={setQuery}
              autoFocus
              testId="search-input"
            />

            {!query.trim() ? (
              <div className="mt-8">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate">
                  Popular right now
                </p>
                <div className="flex flex-wrap gap-2">
                  {SEARCH_SUGGESTIONS.map(({ label, term }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="search-chip"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6">
                {results.length > 0 ? (
                  <ul className="divide-y divide-line" data-testid="search-results">
                    {results.map((product) => {
                      const price = getProductPrice({ product }).cheapestPrice
                      return (
                        <li key={product.id}>
                          <LocalizedClientLink
                            href={`/products/${product.handle}`}
                            onClick={closeSearch}
                            className="search-result"
                          >
                            <span className="relative size-12 shrink-0 overflow-hidden rounded-field bg-well">
                              {productImageUrl(product) && (
                                <Image
                                  src={productImageUrl(product)!}
                                  alt={product.title}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-ink">
                                {product.title}
                              </span>
                              <span className="block text-xs text-slate">
                                {productCategory(product)}
                              </span>
                            </span>
                            <span className="shrink-0 text-sm font-bold text-blue">
                              {price?.calculated_price ?? ""}
                            </span>
                          </LocalizedClientLink>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="rounded-field border border-line bg-surface px-4 py-6 text-center text-sm text-ink-2">
                    {SEARCH_COPY.noMatches} for “{query}”.
                  </p>
                )}

                <Link
                  href={`/${countryCode}/shop`}
                  onClick={closeSearch}
                  className={buttonVariants({ variant: "link", size: "sm", className: "mt-5" })}
                >
                  Browse the full store <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            )}

            <p className="mt-10 text-[11px] uppercase tracking-[0.18em] text-slate/70">
              {SEARCH_COPY.pressEsc}
            </p>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
