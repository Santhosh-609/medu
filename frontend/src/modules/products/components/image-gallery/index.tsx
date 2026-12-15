"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { HttpTypes } from "@/types/domain"
import Image from "@/components/ui/image"
import { useState } from "react"

import { cn } from "@/lib/cn"
import { IconButton } from "@/components/ui"
import { PRODUCT_COPY, galleryArrowClass, productIconButtonClass } from "@/lib/product"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
}

/** Main preview + thumbnail strip, with hover arrows for browsing images. */
const ImageGallery = ({ images }: ImageGalleryProps) => {
  const [selected, setSelected] = useState(0)
  const list = images ?? []
  const current = Math.min(selected, Math.max(list.length - 1, 0))
  const active = list[current]

  if (!list.length) {
    return (
      <div className="h-[300px] w-full rounded-card bg-well shadow-float sm:h-[420px] lg:h-[440px] xl:h-[520px]" />
    )
  }

  return (
    <div className="w-full">
      <div className="group/preview relative h-[300px] w-full overflow-hidden rounded-card border border-line bg-[#f4f4f2] shadow-float sm:h-[420px] lg:h-[440px] xl:h-[520px]">
        {active?.url && (
          <Image
            key={active.id}
            src={active.url}
            alt={`Product image ${current + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-contain mix-blend-multiply"
          />
        )}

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

      {list.length > 1 && (
        <div className="no-scrollbar mt-3 grid grid-cols-5 gap-2 sm:gap-3">
          {list.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Show image ${index + 1}`}
              aria-current={index === current ? "true" : undefined}
              className={cn(
                "relative aspect-square overflow-hidden rounded-field border transition-all",
                index === current
                  ? "border-blue ring-1 ring-blue after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-blue"
                  : "border-line hover:border-blue/50"
              )}
            >
              {image.url && (
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="80px"
                  className={cn(
                    "object-cover mix-blend-multiply transition duration-500",
                    index === current ? "grayscale-0" : "grayscale"
                  )}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default ImageGallery
