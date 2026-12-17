"use client"

import { useEffect, useState } from "react"
import Image from "@/components/ui/image"

import { buttonVariants } from "@/components/ui"
import { cn } from "@/lib/cn"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type HeroSlide = {
  id: string
  subtitle: string
  title: string
  image: string
  href: string
}

export default function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (slides.length < 2) return
    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % slides.length),
      4000
    )
    return () => window.clearInterval(timer)
  }, [slides.length])

  if (!slides.length) return null

  return (
    <section className="px-3 pt-3 sm:px-6 sm:pt-6 xl:px-16" aria-label="Featured collections">
      <div className="relative mx-auto aspect-[4/5] w-full max-w-site overflow-hidden rounded-[24px] border-[5px] border-white shadow-float sm:aspect-[16/10] sm:rounded-panel sm:border-[6px] lg:aspect-[1750/720]">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            aria-hidden={index !== active}
            className={cn(
              "absolute inset-0 transition-opacity duration-700",
              index === active ? "opacity-100" : "pointer-events-none opacity-0"
            )}
          >
            <Image
              src={slide.image}
              alt=""
              fill
              priority={index === 0}
              sizes="100vw"
              className={cn(
                "object-cover object-center",
                index === active && "animate-kenburns"
              )}
            />
            <div className="absolute inset-0 bg-hero-shade" />
            <div className="absolute inset-0 flex items-end sm:items-center">
              <div className="w-full px-6 pb-16 sm:px-12 sm:pb-0 lg:px-20">
                <p className="mb-3 font-display text-[11px] font-bold uppercase tracking-[0.22em] text-white/90 sm:text-xs">
                  {slide.subtitle}
                </p>
                <h1 className="max-w-2xl font-display text-[34px] font-semibold leading-[1.04] tracking-[-0.02em] text-white sm:text-5xl lg:text-[70px] lg:leading-[80px]">
                  {slide.title}
                </h1>
                <LocalizedClientLink
                  href={slide.href}
                  className={buttonVariants({
                    variant: "key",
                    size: "md",
                    shape: "card",
                    className: "mt-6 sm:mt-8 sm:min-h-[50px] sm:px-7",
                  })}
                >
                  Visit the Store
                </LocalizedClientLink>
              </div>
            </div>
          </div>
        ))}

        {slides.length > 1 && (
          <div className="absolute bottom-4 right-5 z-10 flex items-center gap-2 sm:bottom-6 sm:right-10">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                aria-current={index === active}
                onClick={() => setActive(index)}
                className={cn(
                  "h-2 rounded-circle transition-all duration-300",
                  index === active ? "w-7 bg-white" : "w-2 bg-white/60 hover:bg-white"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
