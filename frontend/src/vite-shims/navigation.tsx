import { useEffect, useMemo } from "react"
import {
  useLocation,
  useNavigate,
  useParams as useRouterParams,
} from "react-router-dom"

import { DEFAULT_COUNTRY_CODE, normalizeHref } from "@lib/util/url"

type NavigateFn = (to: string, options?: { replace?: boolean; scroll?: boolean }) => void

let globalNavigate: NavigateFn | null = null
let scrollFalsePath: string | null = null

const rememberScrollOption = (options?: { scroll?: boolean }) => {
  if (options?.scroll === false && typeof window !== "undefined") {
    scrollFalsePath = window.location.pathname
  }
}

export const prepareLinkScroll = (scroll?: boolean) =>
  rememberScrollOption({ scroll })

export const setGlobalNavigate = (fn: NavigateFn | null) => {
  globalNavigate = fn
}

/** Mounted once inside the router so imperative helpers can navigate. */
export function RouterBridge() {
  const navigate = useNavigate()
  useEffect(() => {
    globalNavigate = (to, options) => {
      rememberScrollOption(options)
      navigate(normalizeHref(to), { replace: options?.replace ?? false })
    }
    return () => {
      globalNavigate = null
    }
  }, [navigate])
  return null
}

/**
 * Next.js reset scroll on navigation; React Router does not. Reset on pathname
 * changes only, so checkout steps that push `{ scroll: false }` keep position.
 */
export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual"
    }
  }, [])

  useEffect(() => {
    if (scrollFalsePath !== null) {
      const skip = scrollFalsePath === pathname
      scrollFalsePath = null
      if (skip) return
    }
    const reset = () => window.scrollTo(0, 0)
    reset()
    const frame = window.requestAnimationFrame(reset)
    const timer = window.setTimeout(reset, 120)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [pathname])

  return null
}

const asHref = (href: string | URL) => (typeof href === "string" ? href : href.toString())

export function useRouter() {
  const navigate = useNavigate()
  return {
    push: (href: string | URL, options?: { scroll?: boolean }) => {
      rememberScrollOption(options)
      navigate(normalizeHref(asHref(href)))
    },
    replace: (href: string | URL, options?: { scroll?: boolean }) => {
      rememberScrollOption(options)
      navigate(normalizeHref(asHref(href)), { replace: true })
    },
    back: () => navigate(-1),
    forward: () => navigate(1),
    refresh: () => {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("medusa:revalidate"))
      }
    },
    prefetch: () => {},
    isReady: true,
  }
}

/** Imperative redirect used by the migrated data actions. */
export function redirect(url: string | URL) {
  const href = asHref(url)
  if (/^https?:\/\//i.test(href)) {
    window.location.assign(href)
    return
  }
  if (globalNavigate) {
    globalNavigate(href)
  } else {
    window.location.assign(normalizeHref(href))
  }
}

export class NotFoundError extends Error {
  constructor(message = "Not found") {
    super(message)
    this.name = "NotFoundError"
  }
}

export function notFound(): never {
  throw new NotFoundError()
}

export function unstable_rethrow(error: unknown) {
  // Keep framework-style control-flow errors, let regular errors be handled.
  if (error instanceof NotFoundError) throw error
}

/** The store has one region; keep the legacy param available to migrated code. */
export const useParams = <T extends Record<string, string>>() =>
  ({ countryCode: DEFAULT_COUNTRY_CODE, ...useRouterParams() }) as unknown as T
export const usePathname = () => useLocation().pathname
export const useSearchParams = () => {
  const search = useLocation().search
  return useMemo(() => new URLSearchParams(search), [search])
}
