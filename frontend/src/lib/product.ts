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
  scrollThumbnailsUp: "Scroll thumbnails up",
  scrollThumbnailsDown: "Scroll thumbnails down",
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

/** Tighter label/value spacing, then a clearer break before the divider. */
export function productOptionLabelClass() {
  return cn(
    "mb-6 font-body text-[11px] font-bold uppercase tracking-[0.12em] text-slate"
  )
}

export function productOptionGroupClass() {
  return cn("flex flex-wrap gap-1.5")
}

export function productOptionDividerClass() {
  return cn("mt-2")
}

/** Thumbs sit left of the preview on desktop, below it on mobile. */
export const GALLERY_SWIPE_THRESHOLD = 40

export function galleryLayoutClass() {
  return cn(
    "flex w-full flex-col-reverse gap-3 md:flex-row md:items-start md:gap-5"
  )
}

export function galleryRailWrapClass() {
  return cn("group/rail relative w-full md:w-[var(--gallery-thumb-size)]")
}

export function galleryThumbRailClass(hasOverflow: boolean) {
  return cn(
    "no-scrollbar flex w-full shrink-0 gap-2 overflow-x-auto",
    "md:h-[var(--gallery-preview-height)] md:w-[var(--gallery-thumb-size)] md:flex-col md:overflow-x-hidden md:overflow-y-auto",
    hasOverflow && "gallery-fade-x md:gallery-fade-y"
  )
}

export function galleryThumbClass(active: boolean) {
  return cn(
    "relative aspect-square w-1/5 shrink-0 overflow-hidden rounded-field border transition-all",
    "md:w-[var(--gallery-thumb-size)]",
    active
      ? cn(
          "border-blue ring-1 ring-blue",
          "after:absolute after:rounded-full after:bg-blue",
          "after:inset-x-0 after:bottom-0 after:h-[3px]",
          "md:after:inset-y-0 md:after:bottom-auto md:after:left-0 md:after:h-auto md:after:w-[3px]"
        )
      : "border-line hover:border-blue/50"
  )
}

export function galleryRailArrowClass(side: "top" | "bottom") {
  return cn(
    "absolute left-1/2 z-20 hidden -translate-x-1/2 opacity-0 transition-opacity duration-200 md:flex",
    "group-hover/rail:opacity-100 focus-visible:opacity-100",
    side === "top" ? "top-2" : "bottom-2",
    productIconButtonClass()
  )
}

export function galleryPreviewClass() {
  return cn(
    "group/preview relative w-full touch-pan-y overflow-hidden rounded-card border border-line bg-[#f4f4f2] shadow-float",
    "h-[var(--gallery-mobile-preview-height)] sm:h-[var(--gallery-sm-preview-height)]",
    "md:h-[var(--gallery-preview-height)] md:flex-1"
  )
}

export function galleryTrackClass() {
  return cn("gallery-track")
}

export function gallerySlideClass() {
  return cn("relative h-full w-full shrink-0")
}

