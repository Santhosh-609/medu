"use client"

import { ArrowUpRight, ChevronRight } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import Image from "@/components/ui/image"
import { useState } from "react"

import { cn } from "@/lib/cn"
import { productImageUrl } from "@lib/util/product-image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * The category + mega menu moved off the header and onto /shop,
 * exactly as requested. It keeps Medusa category links and product data.
 */
export default function CategoryMegaMenu({
  categories,
  products,
}: {
  categories: HttpTypes.StoreProductCategory[]
  products: HttpTypes.StoreProduct[]
}) {
  const roots = categories.filter((category) => !category.parent_category_id)
  const [active, setActive] = useState(roots[0]?.id ?? "")

  if (!roots.length) return null

  const current = roots.find((category) => category.id === active) ?? roots[0]
  const children = (current.category_children ?? []) as HttpTypes.StoreProductCategory[]
  const featured = products
    .filter((product) =>
      [current.name, ...children.map((child) => child.name)].some((name) =>
        [product.categories?.[0]?.name, product.type?.value].includes(name)
      )
    )
    .slice(0, 4)
  const fallbackFeatured = featured.length ? featured : products.slice(0, 4)

  return (
    <section className="content-container pt-10 sm:pt-14" aria-label="Shop categories">
      <div className="rounded-panel border border-[#D7E2F6] bg-blue-panel p-4 shadow-panel sm:p-7">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-3">
          {roots.map((category) => (
            <button
              key={category.id}
              type="button"
              onMouseEnter={() => setActive(category.id)}
              onFocus={() => setActive(category.id)}
              onClick={() => setActive(category.id)}
              className={cn(
                "shrink-0 rounded-circle px-4 py-2.5 font-body text-[13px] font-bold transition-colors sm:text-sm",
                category.id === active
                  ? "bg-blue text-white shadow-[0_4px_10px_-4px_rgba(5,76,180,.7)]"
                  : "bg-surface text-ink-2 hover:text-blue"
              )}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="mt-2 grid gap-5 rounded-card bg-surface p-4 shadow-float sm:p-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="section-kicker mb-4 text-xs">Explore {current.name}</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {children.length > 0 ? (
                children.map((child) => (
                  <li key={child.id}>
                    <LocalizedClientLink
                      href={`/categories/${child.handle}`}
                      className="group/link flex items-center justify-between gap-3 rounded-field px-3 py-2.5 text-sm font-semibold text-ink-2 transition-colors hover:bg-well hover:text-blue"
                    >
                      {child.name}
                      <ChevronRight className="size-4 text-slate transition-transform group-hover/link:translate-x-0.5" />
                    </LocalizedClientLink>
                  </li>
                ))
              ) : (
                <li>
                  <LocalizedClientLink
                    href={`/categories/${current.handle}`}
                    className="flex items-center justify-between rounded-field px-3 py-2.5 text-sm font-semibold text-ink-2 hover:bg-well hover:text-blue"
                  >
                    All {current.name}
                    <ChevronRight className="size-4 text-slate" />
                  </LocalizedClientLink>
                </li>
              )}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {fallbackFeatured.map((product) => (
              <LocalizedClientLink
                key={product.id}
                href={`/products/${product.handle}`}
                className="group/mini flex flex-col gap-2 rounded-field bg-well p-2 transition-colors hover:bg-blue-tint"
              >
                <span className="relative block aspect-square w-full overflow-hidden rounded-field bg-surface">
                  {productImageUrl(product) && (
                    <Image
                      src={productImageUrl(product)!}
                      alt={product.title}
                      fill
                      sizes="120px"
                      className="object-cover mix-blend-multiply"
                    />
                  )}
                </span>
                <span className="line-clamp-2 text-[11px] font-semibold leading-tight text-ink-2">
                  {product.title}
                </span>
                <ArrowUpRight className="size-3.5 text-blue opacity-0 transition-opacity group-hover/mini:opacity-100" />
              </LocalizedClientLink>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
