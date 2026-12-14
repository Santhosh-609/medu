import CategoryPanel from "@/components/storefront/category-panel"
import CollectionsStrip from "@/components/storefront/collections-strip"
import HeroSlider, { type HeroSlide } from "@/components/storefront/hero-slider"
import MainHero from "@/components/storefront/main-hero"
import ProductRail from "@/components/storefront/product-rail"
import TrustPills from "@/components/storefront/trust-pills"
import { buttonVariants } from "@/components/ui"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { productImageUrl } from "@lib/util/product-image"
import { getRegion } from "@lib/data/regions"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import type { HttpTypes } from "@/types/domain"
import { useParams } from "@/lib/router"

const REVIEWS = [
  {
    quote:
      "The ordering experience was effortless and the product arrived exactly as described. Genuine quality, every time.",
    name: "Priya Raman",
    place: "Coimbatore, TN",
  },
  {
    quote:
      "Delivery was booked within a day and the team followed up until everything was perfect. I'll be back for more.",
    name: "Daniel Okafor",
    place: "Chennai, TN",
  },
  {
    quote:
      "Excellent guidance before I bought, and the packaging was spotless. This is how a store should feel.",
    name: "Hannah Becker",
    place: "Bengaluru, KA",
  },
]

type HomeData = {
  products: HttpTypes.StoreProduct[]
  categories: HttpTypes.StoreProductCategory[]
  collections: HttpTypes.StoreCollection[]
}

async function loadHome(countryCode: string): Promise<HomeData | null> {
  const region = await getRegion(countryCode)
  if (!region) return null

  const [
    { response: productResult },
    categoriesResult,
    collectionsResult,
  ] = await Promise.all([
    listProducts({
      countryCode,
      queryParams: {
        limit: 50,
        fields:
          "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*variants.images,+metadata,+tags,+categories",
      },
    }),
    listCategories({ fields: "id,name,handle,parent_category_id" }).catch(() => []),
    listCollections({ fields: "id,handle,title" }).catch(() => ({ collections: [] })),
  ])

  return {
    products: productResult.products,
    categories: categoriesResult,
    collections: collectionsResult.collections,
  }
}

export default function Home() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const { data, loading } = useAsyncData(() => loadHome(countryCode), [countryCode])

  usePageMeta({
    title: "Scaper Choice – Aquarium & Planted Tank Store",
    description:
      "Aquarium lights, filters and planted-tank substrates — genuine products, expert guidance and reliable support.",
  })

  if (loading || !data) return <div className="content-container py-20" />

  const { products, categories, collections } = data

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
          <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-surface shadow-float sm:aspect-[4/4] lg:aspect-[4/5]">
            {products[1]?.images?.[0]?.url && (
              <img
                src={products[1].images[0].url}
                alt={products[1].title}
                className="absolute inset-0 h-full w-full object-cover mix-blend-multiply"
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
              className={buttonVariants({ variant: "dark", size: "md", className: "w-fit" })}
            >
              Shop all products
            </LocalizedClientLink>
          </div>
        </div>
      </section>

      <section className="content-container pt-14 sm:pt-20">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="section-kicker">4.9 average from 2,400 reviews</p>
            <h2 className="section-title mt-2">Loved in 12,000 homes</h2>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {REVIEWS.map((review) => (
            <figure
              key={review.name}
              className="flex h-full flex-col justify-between gap-6 rounded-card border-4 border-white bg-surface p-6 shadow-float"
            >
              <blockquote className="text-sm leading-6 text-ink-2">
                “{review.quote}”
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-circle bg-blue-tint font-body text-xs font-bold text-blue">
                  {review.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </span>
                <span>
                  <span className="block text-sm font-bold text-ink">{review.name}</span>
                  <span className="block text-xs text-slate">{review.place}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="pt-14 sm:pt-20">
        <HeroSlider slides={slides} />
      </div>
    </>
  )
}
