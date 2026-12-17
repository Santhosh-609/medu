import Image from "@/components/ui/image"
import { buttonVariants } from "@/components/ui"
import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Full-bleed storefront hero. Copy and asset live in one place so the
 * marketing page can reuse the shared button and theme tokens without
 * introducing one-off styles.
 */
const HERO = {
  image: "/gallery/hero_bg.webp",
  title: "A Planted aquarium store",
  description:
    "Aquarium lights, filters and planted-tank substrates — genuine products, expert guidance and reliable support for every aquascape.",
  href: "/shop",
  cta: "Visit the Store",
} as const

export default function MainHero() {
  return (
    <section className="relative" aria-label={`${STORE_NAME} storefront`}>
      <div className="relative min-h-[550px] w-full overflow-hidden sm:min-h-[625px] lg:aspect-[1.932] lg:min-h-0">
        <Image
          src={HERO.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-hero-shade" />
        <div className="absolute inset-0 bg-gradient-to-l from-ink/60 via-ink/20 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/45 to-transparent" />

        <div className="absolute inset-0 flex items-end pt-[68px] sm:items-center lg:pt-[76px]">
          <div className="content-container pb-14 sm:pb-0">
            <div className="max-w-xl">
              <h1 className="max-w-2xl font-display text-[34px] font-bold leading-[1.04] tracking-[-0.02em] text-white sm:text-5xl lg:text-[70px] lg:leading-[80px]">
                {HERO.title}
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-white/75 sm:text-base">
                {HERO.description}
              </p>
              <LocalizedClientLink
                href={HERO.href}
                className={buttonVariants({
                  variant: "key",
                  size: "md",
                  shape: "card",
                  className: "mt-8 sm:min-h-[50px] sm:px-7",
                })}
              >
                {HERO.cta}
              </LocalizedClientLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
