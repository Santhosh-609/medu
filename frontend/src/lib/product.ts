import { cn } from "@/lib/cn"
import { buttonVariants } from "@/components/ui"

/** Product-page copy lives here rather than in the markup. */
export const PRODUCT_COPY = {
  share: "Share product",
  copied: "Link copied",
  wishlistAdd: "Add to wishlist",
  wishlistRemove: "Remove from wishlist",
  taxIncluded: "Inclusive of all taxes",
  previousImage: "Previous image",
  nextImage: "Next image",
} as const

/** Category label is a static pill in the search bar colour, not a button. */
export function productCategoryPillClass() {
  return cn(
    "inline-flex shrink-0 items-center rounded-circle bg-well px-4 py-2 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2 shadow-sink"
  )
}

/** Round share/wishlist controls match the header icon treatment. */
export function productIconButtonClass() {
  return cn("border-line/70 bg-well text-ink-2 hover:text-blue")
}

/**
 * Gallery arrows are centred with `inset-y-0 my-auto` rather than a translate.
 * The shared button primitive applies `active:translate-y-px`; combining that
 * with `-translate-y-1/2` made the arrows jump (a "shaking" click) because the
 * press transform replaced the centering transform.
 */
export function galleryArrowClass(side: "left" | "right") {
  return cn(
    "absolute inset-y-0 z-10 my-auto opacity-0 transition-opacity duration-200",
    "group-hover/preview:opacity-100 focus-visible:opacity-100",
    side === "left" ? "left-3" : "right-3"
  )
}

/** Variant/model choices are inline pills, never full-width blocks. */
export function productOptionClass(active: boolean) {
  return cn(
    buttonVariants({
      variant: active ? "primary" : "outline",
      size: "sm",
      shape: "pill",
    }),
    "min-w-16"
  )
}
