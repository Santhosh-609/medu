import { useEffect, useState } from "react"

import { Clock, Mail, MapPin, Navigation, Phone } from "@/components/icons"
import Image from "@/components/ui/image"
import { buttonVariants } from "@/components/ui"
import { cn } from "@/lib/cn"
import {
  CONTACT_COPY,
  CONTACT_INFO,
  CONTACT_MAP_EMBED_URL,
  getStoreStatus,
  type StoreStatus,
} from "@/lib/contact"
import { usePageMeta } from "@/lib/use-page-meta"
import { STORE_NAME } from "@/lib/util/site"

/** Live open/break/closed pill for the store-hours card. */
function StoreStatusPill() {
  const [status, setStatus] = useState<StoreStatus | null>(null)

  useEffect(() => {
    const update = () => setStatus(getStoreStatus())
    update()
    const timer = setInterval(update, 60_000)
    return () => clearInterval(timer)
  }, [])

  if (!status) return null

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-bold",
        status.kind === "open" && "text-success",
        status.kind === "break" && "text-warning",
        status.kind === "closed" && "text-danger",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-circle",
          status.kind === "open" && "bg-success",
          status.kind === "break" && "bg-warning",
          status.kind === "closed" && "bg-danger",
        )}
      />
      {status.label}
    </span>
  )
}

export default function ContactPage() {
  usePageMeta({
    title: `Contact | ${STORE_NAME}`,
    description: CONTACT_COPY.metaDescription,
  })

  const { hours } = CONTACT_INFO
  const address = CONTACT_INFO.addressLines.join(" ")

  const details = [
    {
      icon: MapPin,
      label: CONTACT_COPY.labels.address,
      href: CONTACT_INFO.mapsUrl,
      external: true,
      lines: CONTACT_INFO.addressLines,
    },
    {
      icon: Phone,
      label: CONTACT_COPY.labels.phone,
      href: CONTACT_INFO.phoneHref,
      external: false,
      lines: [CONTACT_INFO.phoneDisplay],
    },
    {
      icon: Mail,
      label: CONTACT_COPY.labels.email,
      href: CONTACT_INFO.emailHref,
      external: false,
      lines: [CONTACT_INFO.email],
    },
  ] as const

  return (
    <div className="content-container py-14 sm:py-20">
      <p className="section-kicker">{CONTACT_COPY.kicker}</p>
      <h1 className="section-title mt-3">{CONTACT_COPY.title}</h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-ink-2 sm:text-base">
        {CONTACT_COPY.intro}
      </p>

      <div className="mt-10 grid gap-5 lg:grid-cols-2 lg:items-stretch">
        {/* Map sits where a contact form would normally go. */}
        <section className="flex flex-col overflow-hidden rounded-card bg-surface shadow-float">
          <iframe
            title={CONTACT_COPY.mapTitle}
            src={CONTACT_MAP_EMBED_URL}
            loading="lazy"
            className="min-h-[320px] w-full flex-1 border-0 sm:min-h-[400px]"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <p className="min-w-0 text-sm font-semibold text-ink">
              {CONTACT_INFO.placeName}
              <span className="block truncate text-xs font-normal text-slate">{address}</span>
            </p>
            <a
              href={CONTACT_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "primary", size: "sm", shape: "pill" })}
            >
              <Navigation className="size-3.5" aria-hidden />
              {CONTACT_COPY.directionsCta}
            </a>
          </div>
        </section>

        <div className="flex flex-col gap-5">
          {/* Store photo, mirroring the reference layout's imagery slot. */}
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-card shadow-float">
            <Image
              src={CONTACT_INFO.heroImage}
              alt={CONTACT_INFO.placeName}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          {/* Google-listing style place card, linking to the store page. */}
          <a
            href={CONTACT_INFO.mapsUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={CONTACT_COPY.placeCardLabel}
            className="group flex overflow-hidden rounded-card bg-surface shadow-float transition-all duration-200 hover:-translate-y-0.5 hover:shadow-float-hover"
          >
            <span className="relative w-28 shrink-0 sm:w-36">
              <Image
                src={CONTACT_INFO.heroImage}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
            </span>
            <span className="min-w-0 p-4 sm:p-5">
              <span className="block font-display text-base font-bold text-ink transition-colors group-hover:text-blue">
                {CONTACT_INFO.placeName}
              </span>
              <span className="mt-1 block line-clamp-2 text-sm leading-6 text-slate">
                {address}
              </span>
              <span className="mt-1 block text-sm font-semibold text-blue">
                {CONTACT_INFO.mapsLinkLabel}
              </span>
            </span>
          </a>

          {/* Contact details grid. */}
          <div className="grid gap-4 sm:grid-cols-2">
            {details.map((detail) => {
              const Icon = detail.icon
              return (
                <a
                  key={detail.label}
                  href={detail.href}
                  {...(detail.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="group rounded-card bg-surface p-5 shadow-float transition-all duration-200 hover:-translate-y-0.5 hover:shadow-float-hover"
                >
                  <span className="flex items-center gap-2 text-blue">
                    <Icon className="size-5" aria-hidden />
                    <span className="font-display text-sm font-bold uppercase tracking-[0.08em] text-ink">
                      {detail.label}
                    </span>
                  </span>
                  <span className="mt-3 block text-sm leading-6 text-ink-2 transition-colors group-hover:text-ink">
                    {detail.lines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </a>
              )
            })}

            <div className="rounded-card bg-surface p-5 shadow-float">
              <span className="flex items-center gap-2 text-blue">
                <Clock className="size-5" aria-hidden />
                <span className="font-display text-sm font-bold uppercase tracking-[0.08em] text-ink">
                  {CONTACT_COPY.labels.hours}
                </span>
              </span>
              <span className="mt-3 block text-sm leading-6 text-ink-2">
                <span className="block font-bold text-ink">
                  {CONTACT_COPY.openToday}: {hours.openLabel} – {hours.closeLabel}
                </span>
                <span className="block">
                  {CONTACT_COPY.breakRow}: {hours.breakLabel}
                </span>
                <span className="mt-1 block text-xs text-slate">
                  {CONTACT_COPY.callBeforeVisit}
                </span>
              </span>
              <span className="mt-3 block">
                <StoreStatusPill />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
