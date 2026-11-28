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

export function ViewAllLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="group/view shrink-0 font-body text-sm font-semibold text-ink transition-colors hover:text-blue"
    >
      view all
      <span className="inline-block transition-transform group-hover/view:translate-x-0.5">
        ›
      </span>
    </a>
  )
}

export default SectionHeading
