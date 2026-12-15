"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import { useRef } from "react"

import ProductCard from "@/components/storefront/product-card"
import { Reveal, SectionHeading, ViewAllLink } from "@/components/ui"

export default function ProductRail({
  title,
  products,
  href = "/shop",
  countdown,
}: {
  title: string
  products: HttpTypes.StoreProduct[]
  href?: string
  countdown?: boolean
}) {
  const track = useRef<HTMLDivElement>(null)

  const scroll = (direction: 1 | -1) => {
    const node = track.current
    if (!node) return
    const card = node.querySelector<HTMLElement>("article")
    node.scrollBy({
      left: direction * ((card?.offsetWidth ?? 280) + 20),
      behavior: "smooth",
    })
  }

  if (!products.length) return null

  return (
    <section className="content-container pt-10 sm:pt-14">
      <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
        <div className="flex items-baseline gap-4">
          <SectionHeading title={title} className="mb-0" />
          {countdown && (
            <span className="hidden rounded-field border-b-2 border-[#C02C30] bg-[#C02C30] px-3 py-2 font-body text-sm font-semibold text-white sm:inline-block">
              Ends soon
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <ViewAllLink href={href} />
          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              aria-label="Previous products"
              onClick={() => scroll(-1)}
              className="flex size-10 items-center justify-center rounded-circle bg-surface shadow-key transition-transform hover:-translate-y-0.5"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next products"
              onClick={() => scroll(1)}
              className="flex size-10 items-center justify-center rounded-circle bg-surface shadow-key transition-transform hover:-translate-y-0.5"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={track}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4 xl:grid-cols-5"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[72%] shrink-0 snap-start sm:w-auto"
          >
            <Reveal>
              <ProductCard product={product} />
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  )
}
