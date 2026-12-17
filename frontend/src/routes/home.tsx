import HeroSlider, { type HeroSlide } from "@/components/storefront/hero-slider"
import MainHero from "@/components/storefront/main-hero"
import { ProductGridSkeleton } from "@/components/storefront/product-card-skeleton"
import ProductRail from "@/components/storefront/product-rail"
import ReviewsSection from "@/components/storefront/reviews-section"
import { buttonVariants } from "@/components/ui"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { listProducts } from "@lib/data/products"
import { productImageUrl } from "@lib/util/product-image"
import { getRegion } from "@lib/data/regions"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import type { HttpTypes } from "@/types/domain"
import { useParams } from "@/lib/router"

type HomeData = {
  products: HttpTypes.StoreProduct[]
}

/** Static sections must render even when the API is unreachable. */
async function loadHome(countryCode: string): Promise<HomeData> {
  const region = await getRegion(countryCode).catch(() => null)
  if (!region) return { products: [] }

  const { response } = await listProducts({
    countryCode,
    queryParams: {
      limit: 50,
      fields:
        "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*variants.images,+metadata,+tags,*categories",
    },
  }).catch(() => ({ response: { products: [], count: 0 } }))

  return { products: response.products }
}

export default function Home() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { data, loading } = useAsyncData(() => loadHome(countryCode), [countryCode])

  usePageMeta({
    title: "Scaper Choice – Aquarium & Planted Tank Store",
    description:
      "Aquarium lights, filters and planted-tank substrates — genuine products, expert guidance and reliable support.",
  })

  if (loading) {
    return (
      <>
        <MainHero />
        <div className="content-container py-12">
          <ProductGridSkeleton count={8} />
        </div>
      </>
    )
  }

  if (!data) return <MainHero />

  const { products } = data

  const slides: HeroSlide[] = products
    .map((product) => ({ product, image: productImageUrl(product) }))
    .filter((item) => item.image)
    .slice(0, 3)
    .map(({ product, image }) => ({
      id: product.id,
      subtitle: product.collection?.title || "Featured pick",
      title: product.title,
      image: image!,
      href: `/products/${product.handle}`,
    }))

  return (
    <>
      <MainHero />
      <HeroSlider slides={slides} />
      {/* <TrustPills />
      <CategoryPanel categories={categories} products={products} /> */}
      <ProductRail title="New Arrivals" products={products.slice(0, 10)} />
      {/* <CollectionsStrip collections={collections as any} products={products} />
      <ProductRail title="Top Deals" products={[...products].reverse().slice(0, 10)} countdown /> */}

      <section className="content-container pt-14 sm:pt-20">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="relative aspect-square overflow-hidden rounded-card bg-surface shadow-float">
            {products[1]?.images?.[0]?.url && (
              <img
                src={products[1].images[0].url}
                alt={products[1].title}
                className="absolute inset-0 h-full w-full object-contain mix-blend-multiply"
              />
            )}
          </div>
          <div className="flex flex-col gap-5">
            <p className="section-kicker">Shop the look</p>
            <h2 className="section-title max-w-xl">
              Everything you need, curated for the way you create.
            </h2>
            <p className="max-w-lg text-sm leading-7 text-ink-2 sm:text-base">
              Build your kit from pieces that work together. Every product is
              chosen for its craft, reliability and the way it feels in your hands.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {products.slice(2, 6).map((product) => (
                <LocalizedClientLink
                  key={product.id}
                  href={`/products/${product.handle}`}
                  className="flex items-center gap-3 rounded-card bg-surface p-3 shadow-float transition-transform hover:-translate-y-0.5"
                >
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-field bg-well">
                    {productImageUrl(product) && (
                      <img
                        src={productImageUrl(product)!}
                        alt=""
                        className="h-full w-full object-cover mix-blend-multiply"
                      />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-ink">
                      {product.title}
                    </span>
                    <span className="block truncate text-[11px] text-slate">
                      View product
                    </span>
                  </span>
                </LocalizedClientLink>
              ))}
            </div>
            <LocalizedClientLink
              href="/shop"
              className={buttonVariants({ variant: "key", size: "md", className: "w-fit" })}
            >
              View all products
            </LocalizedClientLink>
          </div>
        </div>
      </section>

      <ReviewsSection />

      <div className="pt-14 sm:pt-20">
        <HeroSlider slides={slides} />
      </div>
    </>
  )
}
