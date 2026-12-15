import { cn } from "@/lib/cn"

/** Single skeleton primitive for every loading placeholder in the storefront. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-field bg-well", className)} />
}

export default Skeleton
