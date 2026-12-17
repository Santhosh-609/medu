import { cn } from "@/lib/cn"
import { buttonVariants } from "@/components/ui"

/** All shop-page copy and sizing live here, never in markup. */
export const SHOP_COPY = {
  kicker: "The full collection",
  title: "Everything for your planted tank",
  description:
    "Lights, filters, CO2, fertilizers, substrates and hardscape — all the gear you need to build and keep a thriving aquascape.",
  all: "All products",
  searchPlaceholder: "Search products",
  emptyTitle: "No products found",
  emptyHint: "Try another category or a different search term.",
  gridLabel: "Products",
  filterLabel: "Browse by category",
  paginationLabel: "Product pages",
} as const

export const SHOP_PRODUCTS_PER_PAGE = 12

/** Category pills use the same button primitive as the rest of the app. */
export function shopFilterClass(active: boolean) {
  return cn(
    buttonVariants({
      variant: active ? "primary" : "outline",
      size: "sm",
      shape: "pill",
    }),
    "shrink-0 px-3.5 text-xs sm:text-[13px]"
  )
}

/** Search sits beside the pills on desktop and below them on mobile. */
export function shopSearchClass() {
  return cn("w-full shrink-0 md:w-72")
}
