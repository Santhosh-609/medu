import { notFound, useParams } from "@/lib/router"
import { listProducts } from "@lib/data/products"
import { getRegion, listRegions } from "@lib/data/regions"
import ProductTemplate from "@modules/products/templates"
import type { HttpTypes } from "@/types/domain"
import { isVariantInStock } from "@lib/util/inventory"
import { productImageUrl } from "@lib/util/product-image"
import {
  buildProductStructuredData,
  getPricedVariants,
  toJsonLd,
} from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import { useAsyncData } from "@/lib/use-async"
import { usePageMeta } from "@/lib/use-page-meta"

type ProductData = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  structuredData: ReturnType<typeof buildProductStructuredData>
  metadata: {
    title: string
    description: string
    alternates: {
      canonical: string
      languages: Record<string, string>
      types: { "text/markdown": string }
    }
    openGraph: {
      title: string
      description: string
      url: string
      images: string[]
    }
  }
}

async function loadProduct(
  countryCode: string,
  handle: string
): Promise<ProductData | null> {
  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  const pricedProduct = await listProducts({
    countryCode,
    queryParams: {
      handle,
      fields:
        "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*variants.images,*variants.options,*categories,+metadata,+tags",
    },
  }).then(({ response }) => response.products[0])

  if (!pricedProduct) {
    return null
  }

  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const path = `/products/${pricedProduct.handle}`
  const productUrl = `${origin}/${countryCode}${path}`
  const description = pricedProduct.description || pricedProduct.title
  const title = `${pricedProduct.title} | ${STORE_NAME}`
  const ogImage = productImageUrl(pricedProduct)

  const structuredData = buildProductStructuredData({
    product: pricedProduct,
    region,
    countryCode,
    productUrl: `${origin}/${countryCode}/products/${pricedProduct.handle}`,
  })

  return {
    product: pricedProduct,
    region,
    structuredData,
    metadata: {
      title,
      description,
      alternates: {
        canonical: productUrl,
        languages: Object.fromEntries(
          listCountryCodes(regions).map((code) => [
            `en-${code.toUpperCase()}`,
            `${origin}/${code}${path}`,
          ])
        ),
        types: { "text/markdown": `${productUrl}.md` },
      },
      openGraph: {
        title,
        description,
        url: productUrl,
        images: ogImage ? [ogImage] : [],
      },
    },
  }
}

const ProductMetaTags = ({
  product,
  region,
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
}) => {
  const variants = getPricedVariants(product)
  const cheapest: any = variants.reduce(
    (min: any, v: any) =>
      !min ||
      v.calculated_price!.calculated_amount! <
        min.calculated_price!.calculated_amount!
        ? v
        : min,
    undefined
  )
  const currency = region.currency_code.toUpperCase()
  const amount = cheapest?.calculated_price?.calculated_amount?.toFixed(2)

  return (
    <>
      <meta property="og:type" content="product" />
      {amount && (
        <>
          <meta property="product:price:amount" content={amount} />
          <meta property="product:price:currency" content={currency} />
          <meta property="og:price:amount" content={amount} />
          <meta property="og:price:currency" content={currency} />
        </>
      )}
      <meta
        property="product:availability"
        content={variants.some(isVariantInStock) ? "in stock" : "out of stock"}
      />
    </>
  )
}

export default function ProductPage() {
  const params = useParams<{ countryCode: string; handle: string }>()
  const { data, loading } = useAsyncData(
    () => loadProduct(params.countryCode, params.handle),
    [params.countryCode, params.handle]
  )

  usePageMeta({
    title: data?.metadata.title,
    description: data?.metadata.description,
    canonical: data?.metadata.alternates.canonical,
    languages: data?.metadata.alternates.languages,
    markdown: data?.metadata.alternates.types["text/markdown"],
    openGraph: data?.metadata.openGraph,
  })

  if (loading || data === undefined) return <div className="content-container py-20" />

  if (!data) return notFound()

  const { product: pricedProduct, region, structuredData } = data

  return (
    <>
      <ProductMetaTags product={pricedProduct} region={region} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <ProductTemplate
        product={pricedProduct}
        region={region}
        countryCode={params.countryCode}
      />
    </>
  )
}
