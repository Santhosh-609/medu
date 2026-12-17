import { buttonVariants, SectionHeading } from "@/components/ui"
import { usePageMeta } from "@/lib/use-page-meta"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const VALUES = [
  {
    title: "Genuine products",
    body: "Every item we list is sourced from authorised channels and checked before it reaches you.",
  },
  {
    title: "Expert guidance",
    body: "Our team lives and breathes aquariums and planted tanks, and we are happy to help you choose.",
  },
  {
    title: "Reliable support",
    body: "From warranty questions to delivery updates, we stay with you long after checkout.",
  },
]

export default function AboutPage() {
  usePageMeta({
    title: "About us",
    description: "The story behind Scaper Choice.",
  })

  return (
    <div className="content-container py-14 sm:py-20">
      <SectionHeading title="Our story" />
      <h1 className="section-title max-w-3xl">
        Built for people who care about the gear they use.
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-8 text-ink-2">
        Scaper Choice started with a simple idea: building a planted aquarium should
        feel as considered as enjoying it. We bring together genuine products,
        honest advice and support that does not end at checkout.
      </p>

      <div className="mt-12 grid gap-5 sm:grid-cols-3">
        {VALUES.map((value) => (
          <article
            key={value.title}
            className="rounded-card bg-surface p-6 shadow-float sm:p-8"
          >
            <h2 className="font-display text-xl font-semibold text-ink">
              {value.title}
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink-2">{value.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <LocalizedClientLink
          href="/shop"
          className={buttonVariants({ variant: "primary", size: "md" })}
        >
          Explore the collection
        </LocalizedClientLink>
        <LocalizedClientLink
          href="/contact"
          className={buttonVariants({ variant: "outline", size: "md" })}
        >
          Talk to us
        </LocalizedClientLink>
      </div>
    </div>
  )
}
