"use client"

import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  X,
} from "lucide-react"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

import Image from "@/components/ui/image"
import { IconButton } from "@/components/ui"
import {
  GALLERY_COPY,
  GalleryTile,
  lightboxControlClass,
  lightboxFooterClass,
  lightboxImageClass,
  lightboxOverlayClass,
  lightboxStageClass,
} from "@/lib/gallery"

const ZOOM_STEP = 0.25
const MIN_ZOOM = 1
const MAX_ZOOM = 3

/** Full-screen image preview with navigation, zoom and keyboard controls. */
export function GalleryLightbox({
  tiles,
  index,
  onIndexChange,
  onClose,
}: {
  tiles: GalleryTile[]
  index: number
  onIndexChange: (index: number) => void
  onClose: () => void
}) {
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const tile = tiles[index]

  useEffect(() => setZoom(MIN_ZOOM), [index])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
      if (event.key === "ArrowLeft") {
        onIndexChange((index - 1 + tiles.length) % tiles.length)
      }
      if (event.key === "ArrowRight") {
        onIndexChange((index + 1) % tiles.length)
      }
      if (event.key === "+" || event.key === "=") {
        setZoom((value) => Math.min(MAX_ZOOM, value + ZOOM_STEP))
      }
      if (event.key === "-") {
        setZoom((value) => Math.max(MIN_ZOOM, value - ZOOM_STEP))
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, onClose, onIndexChange, tiles.length])

  if (typeof document === "undefined" || !tile) return null

  return createPortal(
    <div className={lightboxOverlayClass()} role="dialog" aria-modal="true">
      <div className={lightboxStageClass()}>
        <IconButton
          type="button"
          variant="outline"
          aria-label={GALLERY_COPY.close}
          onClick={onClose}
          className={`absolute right-4 top-4 z-10 ${lightboxControlClass()}`}
        >
          <X />
        </IconButton>

        <IconButton
          type="button"
          variant="outline"
          aria-label={GALLERY_COPY.previous}
          onClick={() => onIndexChange((index - 1 + tiles.length) % tiles.length)}
          className={`absolute inset-y-0 left-4 z-10 my-auto ${lightboxControlClass()}`}
        >
          <ChevronLeft />
        </IconButton>

        <Image
          src={tile.src}
          alt={tile.alt}
          className={lightboxImageClass()}
          style={{ transform: `scale(${zoom})` }}
        />

        <IconButton
          type="button"
          variant="outline"
          aria-label={GALLERY_COPY.next}
          onClick={() => onIndexChange((index + 1) % tiles.length)}
          className={`absolute inset-y-0 right-4 z-10 my-auto ${lightboxControlClass()}`}
        >
          <ChevronRight />
        </IconButton>
      </div>

      <div className={lightboxFooterClass()}>
        <IconButton
          type="button"
          variant="outline"
          aria-label={GALLERY_COPY.zoomOut}
          disabled={zoom <= MIN_ZOOM}
          onClick={() => setZoom((value) => Math.max(MIN_ZOOM, value - ZOOM_STEP))}
          className={lightboxControlClass()}
        >
          <Minus />
        </IconButton>
        <span className="min-w-16 text-center font-body text-sm font-semibold text-white">
          {Math.round(zoom * 100)}%
        </span>
        <IconButton
          type="button"
          variant="outline"
          aria-label={GALLERY_COPY.zoomIn}
          disabled={zoom >= MAX_ZOOM}
          onClick={() => setZoom((value) => Math.min(MAX_ZOOM, value + ZOOM_STEP))}
          className={lightboxControlClass()}
        >
          <Plus />
        </IconButton>
      </div>
    </div>,
    document.body
  )
}

export default GalleryLightbox
