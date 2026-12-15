"use client"

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from "lucide-react"
import { HttpTypes } from "@/types/domain"
import Image from "@/components/ui/image"
import { useEffect, useLayoutEffect, useRef, useState, type TouchEvent } from "react"

import { cn } from "@/lib/cn"
import { IconButton } from "@/components/ui"
import {
  GALLERY_SWIPE_THRESHOLD,
  PRODUCT_COPY,
  galleryArrowClass,
  galleryLayoutClass,
  galleryPreviewClass,
  galleryRailArrowClass,
  galleryRailWrapClass,
  gallerySlideClass,
  galleryThumbClass,
  galleryTrackClass,
  galleryThumbRailClass,
  productIconButtonClass,
} from "@/lib/product"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
}

/** Main preview with a vertical thumbnail rail on desktop, horizontal on mobile. */
const ImageGallery = ({ images }: ImageGalleryProps) => {
  const [selected, setSelected] = useState(0)
  const [canUp, setCanUp] = useState(false)
  const [canDown, setCanDown] = useState(false)
  const railRef = useRef<HTMLDivElement>(null)
  const touchStartX = useRef<number | null>(null)
  const list = images ?? []
  const current = Math.min(selected, Math.max(list.length - 1, 0))
  const hasOverflow = list.length > 5

  const updateRail = () => {
    const rail = railRef.current
    if (!rail) return
    setCanUp(rail.scrollTop > 2)
    setCanDown(rail.scrollTop + rail.clientHeight < rail.scrollHeight - 2)
  }

  useLayoutEffect(() => {
    updateRail()
  }, [list.length, current])

  useEffect(() => {
    window.addEventListener("resize", updateRail)
    return () => window.removeEventListener("resize", updateRail)
  }, [])

  const scrollRail = (direction: -1 | 1) => {
    const rail = railRef.current
    if (!rail) return
    rail.scrollBy({
      top: direction * rail.clientHeight * 0.6,
      behavior: "smooth",
    })
  }

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null
  }

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartX.current
    touchStartX.current = null
    if (start === null) return

    const delta = (event.changedTouches[0]?.clientX ?? start) - start
    if (Math.abs(delta) < GALLERY_SWIPE_THRESHOLD) return

    setSelected((value) =>
      Math.min(Math.max(value + (delta < 0 ? 1 : -1), 0), list.length - 1)
    )
  }

  if (!list.length) {
    return (
      <div className="h-[300px] w-full rounded-card bg-well shadow-float sm:h-[420px] md:h-[var(--gallery-preview-height)]" />
    )
  }

  return (
    <div className={galleryLayoutClass()}>
      <div className={galleryRailWrapClass()}>
        <div
          ref={railRef}
          onScroll={updateRail}
          className={galleryThumbRailClass(hasOverflow)}
        >
          {list.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Show image ${index + 1}`}
              aria-current={index === current ? "true" : undefined}
              className={galleryThumbClass(index === current)}
            >
              {image.url && (
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="96px"
                  className={cn(
                    "object-cover mix-blend-multiply transition duration-500",
                    index === current ? "grayscale-0" : "grayscale"
                  )}
                />
              )}
            </button>
          ))}
        </div>

        {hasOverflow && canUp && (
          <IconButton
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={PRODUCT_COPY.scrollThumbnailsUp}
            onClick={() => scrollRail(-1)}
            className={galleryRailArrowClass("top")}
          >
            <ChevronUp />
          </IconButton>
        )}
        {hasOverflow && canDown && (
          <IconButton
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={PRODUCT_COPY.scrollThumbnailsDown}
            onClick={() => scrollRail(1)}
            className={galleryRailArrowClass("bottom")}
          >
            <ChevronDown />
          </IconButton>
        )}
      </div>

      <div
        className={galleryPreviewClass()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className={galleryTrackClass()}
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {list.map((image, index) => (
            <div key={image.id} className={gallerySlideClass()}>
              {image.url && (
                <Image
                  src={image.url}
                  alt={`Product image ${index + 1}`}
                  fill
                  priority={index === current}
                  sizes="(max-width: 768px) 100vw, 45vw"
                  className="object-contain mix-blend-multiply"
                />
              )}
            </div>
          ))}
        </div>

        {current > 0 && (
          <IconButton
            type="button"
            variant="outline"
            aria-label={PRODUCT_COPY.previousImage}
            onClick={() => setSelected(current - 1)}
            className={cn(galleryArrowClass("left"), productIconButtonClass())}
          >
            <ChevronLeft />
          </IconButton>
        )}
        {current < list.length - 1 && (
          <IconButton
            type="button"
            variant="outline"
            aria-label={PRODUCT_COPY.nextImage}
            onClick={() => setSelected(current + 1)}
            className={cn(galleryArrowClass("right"), productIconButtonClass())}
          >
            <ChevronRight />
          </IconButton>
        )}

        <span className="absolute bottom-4 left-4 rounded-circle bg-surface/90 px-3 py-1.5 font-body text-xs font-semibold text-ink shadow-key backdrop-blur">
          {current + 1} / {list.length}
        </span>
      </div>
    </div>
  )
}

export default ImageGallery
