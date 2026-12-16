"use client"

import { useEffect, useRef, useState } from "react"

import Image from "@/components/ui/image"
import { Skeleton } from "@/components/ui/skeleton"
import { GalleryLightbox } from "@/components/storefront/gallery-lightbox"
import {
  GALLERY_COPY,
  GALLERY_SCROLL_DURATION,
  GalleryTile,
  galleryRowClass,
  galleryScrollClass,
  galleryTileClass,
} from "@/lib/gallery"

/** Two scrolling rows of scapes, mirroring the reference photo grid. */
export function GalleryStrip({ tiles }: { tiles: GalleryTile[] }) {
  const stripRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef(0)
  const fromRef = useRef(0)
  const startRef = useRef(0)
  const animatingRef = useRef(false)
  const frameRef = useRef<number | null>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const midpoint = Math.ceil(tiles.length / 2)
  const rows = [tiles.slice(0, midpoint), tiles.slice(midpoint)]

  // Smoothly ease a vertical wheel into horizontal travel across the strip.
  useEffect(() => {
    const strip = stripRef.current
    if (!strip) return
    targetRef.current = strip.scrollLeft

    const animate = (now: number) => {
      const progress = Math.min(
        1,
        (now - startRef.current) / GALLERY_SCROLL_DURATION
      )
      const eased = 1 - Math.pow(1 - progress, 3)
      strip.scrollLeft =
        fromRef.current + (targetRef.current - fromRef.current) * eased

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      } else {
        animatingRef.current = false
        frameRef.current = null
      }
    }

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      event.preventDefault()

      const max = strip.scrollWidth - strip.clientWidth
      fromRef.current = strip.scrollLeft
      startRef.current = performance.now()
      targetRef.current = Math.max(
        0,
        Math.min(max, targetRef.current + event.deltaY)
      )

      if (!animatingRef.current) {
        animatingRef.current = true
        frameRef.current = requestAnimationFrame(animate)
      }
    }

    const onScroll = () => {
      if (!animatingRef.current) targetRef.current = strip.scrollLeft
    }

    strip.addEventListener("wheel", onWheel, { passive: false })
    strip.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      strip.removeEventListener("wheel", onWheel)
      strip.removeEventListener("scroll", onScroll)
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    }
  }, [])

  return (
    <>
      <div ref={stripRef} className={galleryScrollClass()}>
        <div className="flex flex-col gap-3">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className={galleryRowClass()}>
              {row.map((tile, columnIndex) => (
                <button
                  key={`${tile.id}-${rowIndex}-${columnIndex}`}
                  type="button"
                  aria-label={`${GALLERY_COPY.view}: ${tile.alt}`}
                  onClick={() => setActiveIndex(tiles.indexOf(tile))}
                  className={galleryTileClass(tile.orientation)}
                >
                  <Image
                    src={tile.src}
                    alt={tile.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, 30vw"
                    className="object-cover"
                  />
                  <span className="sr-only">
                    {tile.orientation === "landscape"
                      ? GALLERY_COPY.landscape
                      : GALLERY_COPY.portrait}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {activeIndex !== null && (
        <GalleryLightbox
          tiles={tiles}
          index={activeIndex}
          onIndexChange={setActiveIndex}
          onClose={() => setActiveIndex(null)}
        />
      )}
    </>
  )
}

export function GalleryStripSkeleton() {
  return (
    <div className={galleryScrollClass()} role="status" aria-label={GALLERY_COPY.loading}>
      <div className="flex flex-col gap-3">
        {[0, 1].map((row) => (
          <div key={row} className={galleryRowClass()}>
            {[0, 1, 2, 3].map((index) => (
              <Skeleton
                key={index}
                className={
                  index % 2 === 0
                    ? "h-full w-[52vw] shrink-0 sm:w-96"
                    : "h-full w-[34vw] shrink-0 sm:w-56"
                }
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default GalleryStrip
