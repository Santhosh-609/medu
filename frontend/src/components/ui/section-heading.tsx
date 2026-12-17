import { ArrowRight } from "@/components/icons"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/cn"

export function SectionHeading({
  title,
  action,
  className,
  kickerClassName,
}: {
  title: string
  action?: React.ReactNode
  className?: string
  kickerClassName?: string
}) {
  return (
    <div
      className={cn(
        "mb-5 flex items-end justify-between gap-4 sm:mb-6",
        className
      )}
    >
      <h2 className={cn("section-kicker", kickerClassName)}>{title}</h2>
      {action}
    </div>
  )
}

/** Shared, themed "view all" chip used by section headings and rails. */
export function ViewAllLink({
  href,
  label = "View all",
}: {
  href: string
  label?: string
}) {
  return (
    <a
      href={href}
      className={buttonVariants({
        variant: "outline",
        size: "sm",
        shape: "pill",
        className: "gap-1.5",
      })}
    >
      {label}
      <ArrowRight className="size-4" aria-hidden />
    </a>
  )
}

export default SectionHeading
