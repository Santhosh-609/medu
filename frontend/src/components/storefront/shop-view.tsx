"use client"

import { useMemo, useState } from "react"

import { HttpTypes } from "@/types/domain"

import ProductCard from "@/components/storefront/product-card"
import SearchField from "@/components/storefront/search-field"
import { Reveal } from "@/components/ui"
import { Pagination } from "@modules/store/components/pagination"
import {
  SHOP_COPY,
  SHOP_PRODUCTS_PER_PAGE,
  shopFilterClass,
  shopSearchClass,
} from "@/lib/shop"
import { filterProducts } from "@/lib/product-search"

/**
 * Shop landing page: heading, category pills, the storefront search field and
 * the product grid. Filtering and pagination happen on the products already
 * fetched by the route, so the results appear directly under the controls.
 */
export default function ShopView({
  categories,
  products,
  categoryProducts,
}: {
  categories: HttpTypes.StoreProductCategory[]
  products: HttpTypes.StoreProduct[]
  categoryProducts: Record<string, string[]>
}) {
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [page, setPage] = useState(1)

  const visible = useMemo(
    () =>
      filterProducts(
        products,
        query,
        categoryId ? categoryProducts[categoryId] ?? [] : null
      ),
    [products, query, categoryId, categoryProducts]
  )

  const totalPages = Math.max(
    1,
    Math.ceil(visible.length / SHOP_PRODUCTS_PER_PAGE)
  )
  const currentPage = Math.min(page, totalPages)
  const pageProducts = visible.slice(
    (currentPage - 1) * SHOP_PRODUCTS_PER_PAGE,
    currentPage * SHOP_PRODUCTS_PER_PAGE
  )

  const selectCategory = (id: string | null) => {
    setCategoryId(id)
    setPage(1)
  }

  const onSearch = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  return (
    <div className="content-container pb-16 pt-10 sm:pt-14">
      <section className="max-w-3xl" aria-label="Shop introduction">
        <p className="section-kicker">{SHOP_COPY.kicker}</p>
        <h1 className="section-title mt-4">{SHOP_COPY.title}</h1>
        <p className="mt-4 max-w-2xl font-body text-sm leading-relaxed text-ink-2 sm:text-base">
          {SHOP_COPY.description}
        </p>
      </section>

      <section className="mt-8 border-y border-line py-5" aria-label={SHOP_COPY.filterLabel}>
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-6">
          <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
            <button
              type="button"
              onClick={() => selectCategory(null)}
              className={shopFilterClass(categoryId === null)}
              aria-pressed={categoryId === null}
            >
              {SHOP_COPY.all}
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => selectCategory(category.id)}
                className={shopFilterClass(categoryId === category.id)}
                aria-pressed={categoryId === category.id}
              >
                {category.name}
              </button>
            ))}
          </div>

          <SearchField
            value={query}
            onChange={onSearch}
            placeholder={SHOP_COPY.searchPlaceholder}
            size="compact"
            className={shopSearchClass()}
            testId="shop-search-input"
          />
        </div>
      </section>

      <section className="mt-8" aria-label={SHOP_COPY.gridLabel} data-testid="products-list">
        {pageProducts.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:gap-6">
            {pageProducts.map((product, index) => (
              <Reveal key={product.id}>
                <ProductCard product={product} priority={index < 4} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-card border border-line bg-surface px-6 py-14 text-center">
            <p className="font-display text-lg font-semibold text-ink">
              {SHOP_COPY.emptyTitle}
            </p>
            <p className="mt-2 text-sm text-ink-2">{SHOP_COPY.emptyHint}</p>
          </div>
        )}

        {totalPages > 1 && (
          <Pagination
            variant="circle"
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            data-testid="product-pagination"
          />
        )}
      </section>
    </div>
  )
}
