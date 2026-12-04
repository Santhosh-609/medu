import { ArrowUpRight } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import Image from "@/components/ui/image"
import { productImageUrl } from "@lib/util/product-image"

import { SectionHeading, ViewAllLink } from "@/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type Tile = {
  id: string
  name: string
  href: string
  image?: string | null
}

export default function CategoryPanel({
  categories,
  products,
}: {
  categories: HttpTypes.StoreProductCategory[]
  products: HttpTypes.StoreProduct[]
}) {
  const roots = categories
    .filter((category) => !category.parent_category_id)
    .slice(0, 6)

  const tiles: Tile[] = roots.map((category, index) => {
    const matched = products.find((product) =>
      [product.categories?.[0]?.name, product.type?.value].includes(category.name)
    )
    return {
      id: category.id,
      name: category.name,
      href: `/categories/${category.handle}`,
      image: productImageUrl(matched) ?? productImageUrl(products[index]),
    }
  })

  if (!tiles.length) return null

  return (
    <section className="content-container pt-10 sm:pt-14">
      <div className="rounded-panel border border-[#D7E2F6] bg-blue-panel p-3 shadow-panel sm:p-8">
        <SectionHeading
          title="Shop Top Categories"
          action={<ViewAllLink href="/shop" />}
        />
        <div className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6 lg:gap-4">
          {tiles.map((tile) => (
            <LocalizedClientLink
              key={tile.id}
              href={tile.href}
              className="group/tile w-[39%] max-w-[190px] shrink-0 snap-start rounded-card border border-blue/10 bg-surface p-2 pb-3.5 shadow-float transition-all duration-200 hover:-translate-y-1 hover:shadow-float-hover sm:w-auto sm:max-w-none"
            >
              <span className="relative block aspect-square w-full overflow-hidden rounded-[22px] bg-well">
                {tile.image && (
                  <Image
                    src={tile.image}
                    alt={tile.name}
                    fill
                    sizes="(max-width: 640px) 39vw, 16vw"
                    className="object-cover mix-blend-multiply transition-transform duration-700 group-hover/tile:scale-105"
                  />
                )}
              </span>
              <span className="mt-3.5 flex items-center justify-between gap-2 px-1.5">
                <span className="font-body text-sm font-bold leading-tight text-ink-2 sm:text-base">
                  {tile.name}
                </span>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-circle bg-blue-key text-white transition-transform duration-200 group-hover/tile:rotate-45">
                  <ArrowUpRight className="size-4" aria-hidden />
                </span>
              </span>
            </LocalizedClientLink>
          ))}
        </div>
      </div>
    </section>
  )
}
