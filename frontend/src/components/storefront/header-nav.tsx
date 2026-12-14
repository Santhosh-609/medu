"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

import {
  HEADER_COPY,
  NAV_LINKS,
  headerLinkClass,
  headerNavTrackClass,
} from "@/lib/header"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type Track = { center: number }

/**
 * Desktop navigation with a single fixed-length indicator that slides between
 * links. Only the centre of the active link is measured, so the bar keeps a
 * uniform width while still animating when the route changes.
 */
export default function HeaderNav({
  pathname,
  overlay,
}: {
  pathname: string
  overlay: boolean
}) {
  const navRef = useRef<HTMLElement | null>(null)
  const [track, setTrack] = useState<Track | null>(null)

  const path = pathname || "/"
  const isActive = (href: string) =>
    href === "/" ? path === "/" : path.startsWith(href)

  const measure = useCallback(() => {
    const nav = navRef.current
    if (!nav) return

    const active = nav.querySelector<HTMLElement>('[data-active="true"]')
    if (!active || active.offsetWidth === 0) {
      setTrack(null)
      return
    }

    setTrack({ center: active.offsetLeft + active.offsetWidth / 2 })
  }, [])

  // Layout effect keeps the first paint already on target (no slide-in).
  useLayoutEffect(() => {
    measure()
  }, [measure, pathname])

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return

    let mounted = true
    const run = () => {
      if (mounted) measure()
    }

    const observer = new ResizeObserver(run)
    observer.observe(nav)
    window.addEventListener("resize", run)
    // Labels change width once Ubuntu finishes loading.
    document.fonts?.ready.then(run).catch(() => undefined)

    return () => {
      mounted = false
      observer.disconnect()
      window.removeEventListener("resize", run)
    }
  }, [measure])

  return (
    <nav
      ref={navRef}
      className="relative hidden items-center gap-1 md:flex"
      aria-label={HEADER_COPY.mainNav}
    >
      {NAV_LINKS.map(({ href, label }) => {
        const active = isActive(href)

        return (
          <LocalizedClientLink
            key={href}
            href={href}
            className={headerLinkClass(active, overlay)}
            aria-current={active ? "page" : undefined}
            data-active={active}
            data-testid={`nav-${label.toLowerCase()}-link`}
          >
            {label}
          </LocalizedClientLink>
        )
      })}

      <span
        aria-hidden
        className={headerNavTrackClass(Boolean(track), overlay)}
        style={{ left: track?.center ?? 0 }}
      />
    </nav>
  )
}
