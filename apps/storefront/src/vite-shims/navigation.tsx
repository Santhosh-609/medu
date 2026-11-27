import { useEffect, useMemo } from "react"
import {
  useLocation,
  useNavigate,
  useParams as useRouterParams,
} from "react-router-dom"

type NavigateFn = (to: string, options?: { replace?: boolean; scroll?: boolean }) => void

let globalNavigate: NavigateFn | null = null

export const setGlobalNavigate = (fn: NavigateFn | null) => {
  globalNavigate = fn
}

/** Mounted once inside the router so imperative helpers can navigate. */
export function RouterBridge() {
  const navigate = useNavigate()
  useEffect(() => {
    globalNavigate = (to, options) => {
      navigate(to, { replace: options?.replace ?? false })
    }
    return () => {
      globalNavigate = null
    }
  }, [navigate])
  return null
}

const asHref = (href: string | URL) => (typeof href === "string" ? href : href.toString())

export function useRouter() {
  const navigate = useNavigate()
  return {
    push: (href: string | URL, _options?: { scroll?: boolean }) => navigate(asHref(href)),
    replace: (href: string | URL, _options?: { scroll?: boolean }) =>
      navigate(asHref(href), { replace: true }),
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
    window.location.assign(href)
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

export const useParams = <T extends Record<string, string>>() => useRouterParams() as T
export const usePathname = () => useLocation().pathname
export const useSearchParams = () => {
  const search = useLocation().search
  return useMemo(() => new URLSearchParams(search), [search])
}
