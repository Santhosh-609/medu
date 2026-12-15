import { Skeleton } from "@/components/ui/skeleton"

/** Mirrors ProductCard's proportions so the grid doesn't jump on load. */
export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-card bg-surface p-1.5 shadow-float">
      <Skeleton className="aspect-square w-full rounded-media bg-well/70" />
      <div className="flex flex-1 flex-col gap-2 px-2.5 pb-2 pt-3">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="h-3.5 w-4/5" />
        <Skeleton className="h-3.5 w-3/5" />
        <Skeleton className="mt-2 h-5 w-24" />
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
          <Skeleton className="h-2.5 w-16" />
          <Skeleton className="h-8 w-20 rounded-circle" />
        </div>
      </div>
    </div>
  )
}

/** Grid used while a product list is loading or the API is unavailable. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:gap-6"
      data-testid="products-list-loader"
    >
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  )
}
