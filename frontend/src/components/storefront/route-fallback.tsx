import { ProductGridSkeleton } from "@/components/storefront/product-card-skeleton"
import { Skeleton } from "@/components/ui/skeleton"

/** Shown while a lazily imported route chunk is loading. */
export function RouteFallback() {
  return (
    <div className="content-container py-12" role="status" aria-label="Loading page">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-4 h-9 w-2/3 max-w-lg" />
      <Skeleton className="mt-4 h-4 w-full max-w-xl" />
      <div className="mt-10">
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  )
}

export default RouteFallback
