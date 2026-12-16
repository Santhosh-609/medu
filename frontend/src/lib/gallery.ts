import { cn } from "@/lib/cn"

export const GALLERY_COPY = {
  kicker: "Our scapes",
  title: "Aquascapes we've built",
  description:
    "A closer look at the planted tanks, hardscape layouts and aquascapes our team has created.",
  loading: "Loading gallery",
  landscape: "Landscape",
  portrait: "Portrait",
  view: "View image",
  close: "Close preview",
  previous: "Previous image",
  next: "Next image",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
} as const

export const GALLERY_SCROLL_DURATION = 450

export type GalleryImage = { id: string; src: string; alt: string }
export type GalleryOrientation = "landscape" | "portrait"
export type GalleryTile = GalleryImage & { orientation: GalleryOrientation }

const FILES = [
  "scape_1",
  "scape_2",
  "scape_3",
  "scape_4",
  "scape_5",
  "scape_6",
] as const

export const GALLERY_IMAGES: GalleryImage[] = FILES.map((file) => ({
  id: file,
  src: `/gallery/scapes/${file}.webp`,
  alt: `${GALLERY_COPY.kicker} ${file.replace("scape_", "")}`,
}))

/** Deterministic shuffle keeps the layout stable between renders/hydration. */
function makeRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Repeat the set so the grid has enough tiles to scroll like a slider. */
export function gallerySequence(count = 24) {
  const random = makeRandom(20261216)
  const pool = GALLERY_IMAGES.flatMap((image) => [image, image])
  return Array.from({ length: count }, (_, index) => pool[index % pool.length])
    .map((image) => ({ image, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ image }) => image)
}

export function galleryOrientation(width: number, height: number): GalleryOrientation {
  return width >= height ? "landscape" : "portrait"
}

export function galleryScrollClass() {
  return cn("gallery-strip-fade no-scrollbar w-full overflow-x-auto pb-2")
}

export function galleryRowClass() {
  return cn(
    "flex gap-3",
    "h-[var(--gallery-row-height-mobile)] sm:h-[var(--gallery-row-height)]"
  )
}

export function galleryTileClass(orientation: GalleryOrientation) {
  return cn(
    "relative h-full shrink-0 overflow-hidden rounded-field border border-line bg-well shadow-float",
    "transition-transform duration-200 hover:-translate-y-0.5",
    orientation === "landscape" ? "w-[52vw] sm:w-96" : "w-[34vw] sm:w-56"
  )
}

export function lightboxOverlayClass() {
  return cn(
    "fixed inset-0 z-[120] flex flex-col bg-ink/90 backdrop-blur-md animate-overlay-in"
  )
}

export function lightboxStageClass() {
  return cn("relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-8")
}

export function lightboxImageClass() {
  return cn(
    "max-h-full max-w-full object-contain rounded-field shadow-float transition-transform duration-200 ease-out motion-reduce:transition-none"
  )
}

export function lightboxFooterClass() {
  return cn(
    "flex shrink-0 items-center justify-center gap-3 border-t border-white/10 px-4 py-4"
  )
}

export function lightboxControlClass() {
  return cn(
    "border-white/20 bg-white/10 text-white shadow-none hover:bg-white/20"
  )
}
