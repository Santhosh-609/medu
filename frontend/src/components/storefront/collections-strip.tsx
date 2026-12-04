import { ArrowUpRight } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import Image from "@/components/ui/image"
import { productImageUrl } from "@lib/util/product-image"

import { SectionHeading, ViewAllLink } from "@/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type CollectionTile = { id: string; handle: string; title: string }

export default function CollectionsStrip({
  collections,
  products,
}: {
  collections: CollectionTile[]
  products: HttpTypes.StoreProduct[]
}) {
  if (!collections.length) return null

  const imageFor = (collectionId: string) =>
    productImageUrl(products.find((product) => product.collection_id === collectionId))

  return (
    <section className="content-container pt-12 sm:pt-16">
      <SectionHeading
        title="Our Favorite Collections"
        action={<ViewAllLink href="/shop" />}
      />
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
        {collections.slice(0, 8).map((collection) => (
          <LocalizedClientLink
            key={collection.id}
            href={`/collections/${collection.handle}`}
            className="group/brand flex w-[72%] shrink-0 snap-start items-center gap-3 rounded-card bg-surface p-2.5 shadow-float transition-all duration-200 hover:-translate-y-0.5 hover:shadow-float-hover sm:w-auto"
          >
            <span className="relative size-12 shrink-0 overflow-hidden rounded-circle bg-well shadow-sink">
              {imageFor(collection.id) && (
                <Image
                  src={imageFor(collection.id)!}
                  alt=""
                  fill
                  sizes="48px"
                  className="object-cover mix-blend-multiply"
                />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-body text-sm font-bold text-ink">
                {collection.title}
              </span>
              <span className="block text-xs text-slate">Explore collection</span>
            </span>
            <span className="flex size-7 shrink-0 items-center justify-center rounded-circle bg-blue-tint text-blue transition-transform group-hover/brand:rotate-45">
              <ArrowUpRight className="size-4" />
            </span>
          </LocalizedClientLink>
        ))}
      </div>
    </section>
  )
}
