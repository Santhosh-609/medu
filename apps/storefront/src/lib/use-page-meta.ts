import { useEffect } from "react"

import { normalizeUrl } from "@lib/util/url"

type PageMeta = {
  title?: string
  description?: string
  canonical?: string
  languages?: Record<string, string>
  markdown?: string
  openGraph?: {
    title?: string
    description?: string
    url?: string
    images?: string[]
  }
  robots?: Record<string, string | boolean>
}

const setMeta = (selector: string, attribute: "name" | "property", key: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement("meta")
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.content = content
}

const setLink = (rel: string, href: string, extra?: Record<string, string>) => {
  const selector = `link[rel="${rel}"]${extra ? Object.entries(extra).map(([k]) => `[${k}]`).join("") : ""}`
  let element = document.head.querySelector<HTMLLinkElement>(selector)
  if (!element) {
    const created = document.createElement("link")
    created.rel = rel
    if (extra) Object.entries(extra).forEach(([key, value]) => created.setAttribute(key, value))
    document.head.appendChild(created)
    element = created
  }
  element.href = href
}

/** Replaces the `metadata` exports of the original App Router pages. */
export function usePageMeta(meta: PageMeta) {
  const { title, description, canonical, languages, markdown, openGraph, robots } = meta
  const languageKey = languages ? JSON.stringify(languages) : undefined
  const imageKey = openGraph?.images?.join("|")

  useEffect(() => {
    if (title) document.title = title
    if (description) setMeta('meta[name="description"]', "name", "description", description)
    if (canonical) setLink("canonical", normalizeUrl(canonical))
    if (languages) {
      Object.entries(languages).forEach(([lang, href]) =>
        setLink("alternate", normalizeUrl(href), { hreflang: lang })
      )
    }
    if (markdown) setLink("alternate", normalizeUrl(markdown), { type: "text/markdown" })
    if (openGraph) {
      if (openGraph.title) setMeta('meta[property="og:title"]', "property", "og:title", openGraph.title)
      if (openGraph.description)
        setMeta('meta[property="og:description"]', "property", "og:description", openGraph.description)
      if (openGraph.url) setMeta('meta[property="og:url"]', "property", "og:url", normalizeUrl(openGraph.url))
      if (imageKey) setMeta('meta[property="og:image"]', "property", "og:image", imageKey.split("|")[0])
    }
    if (robots) {
      const value = Object.entries(robots)
        .filter(([, enabled]) => enabled === true || enabled === "true")
        .map(([directive]) => directive)
        .join(", ")
      if (value) setMeta('meta[name="robots"]', "name", "robots", value)
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, canonical, languageKey, markdown, openGraph?.title, openGraph?.description, openGraph?.url, imageKey])
}
