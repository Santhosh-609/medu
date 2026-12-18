import { buttonVariants } from "@/components/ui"
import { NOT_FOUND_COPY } from "@/lib/not-found"
import { usePageMeta } from "@/lib/use-page-meta"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Themed 404 shown inside the main layout (header + footer included).
 */
export default function NotFound() {
  usePageMeta({
    title: NOT_FOUND_COPY.metaTitle,
    description: NOT_FOUND_COPY.metaDescription,
  })

  return (
    <section className="content-container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="section-kicker">{NOT_FOUND_COPY.kicker}</p>
      <p
        aria-hidden="true"
        className="mt-4 font-display text-[96px] font-bold leading-none tracking-[-0.03em] text-blue sm:text-[140px]"
      >
        {NOT_FOUND_COPY.code}
      </p>
      <h1 className="section-title mt-2">{NOT_FOUND_COPY.heading}</h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-ink-2 sm:text-base">
        {NOT_FOUND_COPY.message}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <LocalizedClientLink
          href={NOT_FOUND_COPY.homeHref}
          className={buttonVariants({ variant: "primary", size: "md", shape: "pill" })}
        >
          {NOT_FOUND_COPY.homeCta}
        </LocalizedClientLink>
        <LocalizedClientLink
          href={NOT_FOUND_COPY.shopHref}
          className={buttonVariants({ variant: "key", size: "md", shape: "pill" })}
        >
          {NOT_FOUND_COPY.shopCta}
        </LocalizedClientLink>
      </div>
    </section>
  )
}
