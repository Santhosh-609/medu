"use client"

import { Heart } from "lucide-react"
import Image from "@/components/ui/image"

import { buttonVariants } from "@/components/ui"
import { useWishlist } from "@/context/use-wishlist"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function WishlistPage() {
  const { items, remove } = useWishlist()

  return (
    <div className="content-container py-14 sm:py-20">
      <div className="mb-8 flex items-center gap-3">
        <Heart className="size-7 fill-blue text-blue" />
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Wishlist
        </h1>
        <span className="rounded-circle bg-blue-tint px-2.5 py-1 text-xs font-bold text-blue">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-panel bg-blue-panel p-10 text-center shadow-panel sm:p-16">
          <p className="text-base text-ink-2">
            Your wishlist is empty. Save the pieces you love and find them here.
          </p>
          <LocalizedClientLink
            href="/shop"
            className={buttonVariants({ variant: "primary", size: "md", className: "mt-6" })}
          >
            Browse the shop
          </LocalizedClientLink>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-card bg-surface p-2 shadow-float"
            >
              <LocalizedClientLink href={`/products/${item.handle}`}>
                <span className="relative block aspect-square w-full overflow-hidden rounded-media bg-well">
                  {item.thumbnail && (
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      sizes="240px"
                      className="object-cover mix-blend-multiply"
                    />
                  )}
                </span>
              </LocalizedClientLink>
              <div className="flex items-start justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-bold text-ink">{item.title}</p>
                  <p className="mt-1 text-sm font-semibold text-blue">{item.price}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${item.title}`}
                  onClick={() => remove(item.id)}
                  className="rounded-circle bg-well px-3 py-2 text-xs font-bold text-ink-2 hover:text-blue"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
