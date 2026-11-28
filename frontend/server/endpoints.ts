/**
 * Endpoint compatibility layer.
 *
 * The Next.js route handlers are imported unchanged and invoked with the
 * `next/server` shim. This module is used by both the Vite dev middleware and
 * the Bun production server, so the storefront keeps its cart, payment-return,
 * markdown, llms.txt, sitemap, robots and UCP endpoints.
 */
import "./load-env"
import { DEFAULT_COUNTRY_CODE } from "../src/lib/util/url"
import { getServerSetCookies, setServerRequest } from "../src/vite-shims/headers"
import { NextRequest } from "../src/vite-shims/server"

import * as apiCartAdd from "../src/app/api/cart/add/route"
import * as apiPaymentReturn from "../src/app/api/payment-return/route"
import * as cartAdd from "../src/app/[countryCode]/(main)/cart/add/route"
import * as cartResume from "../src/app/[countryCode]/(main)/cart/resume/[cartId]/route"
import * as productMarkdown from "../src/app/[countryCode]/(main)/products/[handle]/markdown/route"
import * as llms from "../src/app/llms.txt/route"
import * as ucpWellKnown from "../src/app/.well-known/ucp/route"
import * as ucpMcp from "../src/app/ucp/mcp/route"
import * as ucpV1 from "../src/app/ucp/v1/route"
import * as ucpCart from "../src/app/ucp/v1/cart/route"
import * as ucpCartId from "../src/app/ucp/v1/cart/[cartId]/route"
import * as ucpCatalogLookup from "../src/app/ucp/v1/catalog/lookup/route"
import * as ucpCatalogSearch from "../src/app/ucp/v1/catalog/search/route"
import * as ucpCheckout from "../src/app/ucp/v1/checkout-sessions/route"
import * as ucpCheckoutId from "../src/app/ucp/v1/checkout-sessions/[id]/route"
import * as ucpCheckoutCancel from "../src/app/ucp/v1/checkout-sessions/[id]/cancel/route"
import * as ucpCheckoutComplete from "../src/app/ucp/v1/checkout-sessions/[id]/complete/route"
import * as buy from "../src/app/buy/[items]/route"
import sitemap from "../src/app/sitemap"
import robots from "../src/app/robots"

type Handler = (...args: any[]) => Response | Promise<Response>

type Match = {
  module: Record<string, Handler>
  method: string
  params?: Record<string, string>
}

const path = (value: string) => value.split("?")[0].replace(/\/+$/, "") || "/"

const matchRoute = (request: Request): Match | null => {
  const url = new URL(request.url)
  const p = path(url.pathname)
  const method = request.method.toUpperCase()

  const simple: Array<[string, string, Record<string, Handler>]> = [
    ["/api/cart/add", "POST", apiCartAdd as any],
    ["/api/payment-return", "GET", apiPaymentReturn as any],
    ["/llms.txt", "GET", llms as any],
    ["/.well-known/ucp", "GET", ucpWellKnown as any],
    ["/ucp/mcp", "GET,POST", ucpMcp as any],
    ["/ucp/v1", "GET,POST", ucpV1 as any],
    ["/ucp/v1/cart", "POST", ucpCart as any],
    ["/ucp/v1/catalog/lookup", "POST", ucpCatalogLookup as any],
    ["/ucp/v1/catalog/search", "POST", ucpCatalogSearch as any],
    ["/ucp/v1/checkout-sessions", "POST", ucpCheckout as any],
  ]

  for (const [route, methods, module] of simple) {
    if (p === route && methods.split(",").includes(method)) {
      return { module, method }
    }
  }

  const parts = p.split("/").filter(Boolean)

  if (parts[0] === "cart" && parts[1] === "add") {
    return {
      module: cartAdd as any,
      method,
      params: { countryCode: DEFAULT_COUNTRY_CODE },
    }
  }
  if (parts[0] === "cart" && parts[1] === "resume" && parts[2]) {
    return {
      module: cartResume as any,
      method,
      params: { countryCode: DEFAULT_COUNTRY_CODE, cartId: decodeURIComponent(parts[2]) },
    }
  }
  if (parts[0] === "products" && parts[1]?.endsWith(".md")) {
    return {
      module: productMarkdown as any,
      method,
      params: { countryCode: DEFAULT_COUNTRY_CODE, handle: decodeURIComponent(parts[1].slice(0, -3)) },
    }
  }
  if (parts[0] === "buy" && parts[1]) {
    return { module: buy as any, method, params: { items: parts[1] } }
  }
  if (parts[0] === "ucp" && parts[1] === "v1") {
    const tail = parts.slice(2)
    if (tail[0] === "cart" && tail[1]) {
      return { module: ucpCartId as any, method, params: { cartId: tail[1] } }
    }
    if (tail[0] === "checkout-sessions" && tail[1] && tail[2]) {
      const module =
        tail[2] === "complete" ? ucpCheckoutComplete :
        tail[2] === "cancel" ? ucpCheckoutCancel : ucpCheckoutId
      return {
        module: module as any,
        method,
        params: { id: tail[1] },
      }
    }
    if (tail[0] === "checkout-sessions" && tail[1]) {
      return { module: ucpCheckoutId as any, method, params: { id: tail[1] } }
    }
  }

  return null
}

const robotsResponse = async () => {
  const data = await robots()
  const rules = data.rules as any
  const userAgent = Array.isArray(rules.userAgent) ? rules.userAgent.join(", ") : rules.userAgent
  const allow = Array.isArray(rules.allow) ? rules.allow : [rules.allow]
  const disallow = Array.isArray(rules.disallow) ? rules.disallow : [rules.disallow]
  const body = [
    `User-agent: ${userAgent}`,
    ...allow.filter(Boolean).map((value: string) => `Allow: ${value}`),
    ...disallow.filter(Boolean).map((value: string) => `Disallow: ${value}`),
    `Sitemap: ${data.sitemap}`,
    "",
  ].join("\n")
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}

const sitemapResponse = async () => {
  const entries = await sitemap()
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (entry: { url: string; lastModified?: Date | string | number }) =>
        `  <url><loc>${entry.url}</loc>${
          entry.lastModified
            ? `<lastmod>${new Date(entry.lastModified).toISOString()}</lastmod>`
            : ""
        }</url>`
    ),
    "</urlset>",
    "",
  ].join("\n")
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } })
}

/** Returns a Response for storefront endpoints, or null for SPA routes. */
export async function handleEndpoint(request: Request): Promise<Response | null> {
  const url = new URL(request.url)
  const p = path(url.pathname)

  if (p === "/robots.txt") return robotsResponse()
  if (p === "/sitemap.xml") return sitemapResponse()

  const matched = matchRoute(request)
  if (!matched) return null

  const handler = matched.module[matched.method]
  if (typeof handler !== "function") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { Allow: Object.keys(matched.module).join(", ") },
    })
  }

  setServerRequest(request.headers)
  const context = matched.params ? { params: Promise.resolve(matched.params) } : undefined
  const nextRequest = new NextRequest(request)

  try {
    const response = await handler(nextRequest, context)
    const headers = new Headers(response.headers)
    for (const cookie of getServerSetCookies()) headers.append("Set-Cookie", cookie)
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
  } catch (error) {
    console.error("Endpoint error", error)
    return Response.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    )
  }
}
