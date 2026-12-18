import { STORE_NAME } from "@/lib/util/site"

/**
 * Single source of truth for store contact details, map configuration
 * and opening hours. Wired from the previous scaperchoice.com site
 * (timings/break) and the live Google Business listing (address,
 * coordinates); the footer and contact page both read from here.
 */
export const CONTACT_INFO = {
  placeName: STORE_NAME,
  phoneDisplay: "+91 95263 24888",
  phoneHref: "tel:+919526324888",
  email: "contact@scaper_choice.local",
  emailHref: "mailto:contact@scaper_choice.local",
  addressLines: [
    "Srinidhi Garden, 381/1, Codissia Rd, near Srivatsa Apartment,",
    "Sivasakthi Nagar, Coimbatore, Tamil Nadu 641004",
  ],
  /** Short Google Maps link to the store listing. */
  mapsUrl: "https://maps.app.goo.gl/oqAZUPPtiigsnz8K8",
  mapsLinkLabel: "maps.app.goo.gl",
  heroImage: "/gallery/hero_bg.webp",
  location: { lat: 11.0403112, lng: 77.022478 },
  timezone: "Asia/Kolkata",
  hours: {
    openMinutes: 10 * 60,
    breakStartMinutes: 14 * 60,
    breakEndMinutes: 16 * 60,
    closeMinutes: 20 * 60,
    openLabel: "10:00 AM",
    breakLabel: "2:00 PM – 4:00 PM",
    breakEndLabel: "4:00 PM",
    closeLabel: "8:00 PM",
  },
} as const

/** All contact-page copy in one place. */
export const CONTACT_COPY = {
  metaDescription: `How to contact ${STORE_NAME}.`,
  kicker: "Say hello",
  title: "We'd love to hear from you.",
  intro:
    "Questions about an order, a build, or finding the right plant? Call us, write to us, or stop by the store near Codissia — we're happy to help.",
  mapTitle: `${STORE_NAME} store map`,
  directionsCta: "Get Directions",
  placeCardLabel: `${STORE_NAME} on Google Maps`,
  labels: {
    address: "Address",
    phone: "Phone",
    email: "Email",
    hours: "Store hours",
  },
  openToday: "Open today",
  breakRow: "Break",
  callBeforeVisit: "Please call us before your visit.",
} as const

/**
 * Google Maps embed (no API key, no JS library — just an iframe) framed
 * around the configured store coordinates. Renders Google's detailed
 * street-level UI, unlike the plainer OpenStreetMap embed.
 */
export const CONTACT_MAP_EMBED_URL = (() => {
  const { lat, lng } = CONTACT_INFO.location
  return `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`
})()

export type StoreStatus = {
  kind: "open" | "break" | "closed"
  label: string
}

/** Store open/break/closed status for `now`, in store-local time. */
export function getStoreStatus(now: Date = new Date()): StoreStatus {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: CONTACT_INFO.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now)
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0) % 24
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0)
  const minutes = hour * 60 + minute
  const hours = CONTACT_INFO.hours

  if (minutes >= hours.openMinutes && minutes < hours.breakStartMinutes) {
    return { kind: "open", label: `Open now · Closes ${hours.closeLabel}` }
  }
  if (minutes >= hours.breakStartMinutes && minutes < hours.breakEndMinutes) {
    return { kind: "break", label: `On break · Reopens ${hours.breakEndLabel}` }
  }
  if (minutes >= hours.breakEndMinutes && minutes < hours.closeMinutes) {
    return { kind: "open", label: `Open now · Closes ${hours.closeLabel}` }
  }
  return { kind: "closed", label: `Closed · Opens ${hours.openLabel}` }
}
