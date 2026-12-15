import React, { Suspense, lazy } from "react"

import VariantImageGallery from "@modules/products/components/image-gallery/variant-image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductInfo from "@modules/products/templates/product-info"
import { Skeleton } from "@/components/ui"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"

const ProductTabs = lazy(() => import("@modules/products/components/product-tabs"))
const RelatedProducts = lazy(
  () => import("@modules/products/components/related-products")
)
import { notFound } from "@/lib/router"
import { HttpTypes } from "@/types/domain"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  return (
    <>
      <div
        className="content-container relative grid gap-8 py-8 sm:py-12 lg:grid-cols-[1.15fr_1fr] lg:gap-14"
        data-testid="product-container"
      >
        <div className="w-full">
          <VariantImageGallery product={product} />
        </div>

        <div className="flex w-full flex-col gap-7 lg:sticky lg:top-28 lg:self-start">
          <ProductInfo product={product} />
          <ProductActions product={product} region={region} />
          <ProductOnboardingCta />
          <Suspense fallback={<Skeleton className="h-10 w-full" />}>
            <ProductTabs product={product} />
          </Suspense>
        </div>
      </div>

      <div
        className="content-container my-14 sm:my-20"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
