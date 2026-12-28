/// <reference types="jest" />

import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import {
  createRateLimitMiddleware,
  resetRateLimitBuckets,
} from "../rate-limit"

type MockResponse = {
  statusCode: number
  setHeader: jest.Mock
  status: jest.Mock
  json: jest.Mock
}

const createContext = (ip = "203.0.113.10") => {
  const headers: Record<string, string> = {}
  const res = {
    statusCode: 200,
    setHeader: jest.fn((name: string, value: string) => {
      headers[name] = value
      return res
    }),
    status: jest.fn(),
    json: jest.fn(),
  } as MockResponse
  res.status.mockImplementation((code: number) => {
    res.statusCode = code
    return res
  })
  const req = { ip } as unknown as MedusaRequest
  const next = jest.fn() as unknown as MedusaNextFunction

  return { req, res, next, headers }
}

const callMiddleware = (
  middleware: ReturnType<typeof createRateLimitMiddleware>,
  context: ReturnType<typeof createContext>
) => middleware(context.req, context.res as unknown as MedusaResponse, context.next)

describe("createRateLimitMiddleware", () => {
  beforeEach(() => {
    resetRateLimitBuckets()
    jest.restoreAllMocks()
  })

  it("allows requests up to the limit and rejects the next one with 429", () => {
    const middleware = createRateLimitMiddleware({
      keyPrefix: "test",
      windowMs: 60_000,
      maxRequests: 2,
      message: "Slow down",
    })
    const first = createContext()
    const second = createContext()
    const third = createContext()

    callMiddleware(middleware, first)
    callMiddleware(middleware, second)
    callMiddleware(middleware, third)

    expect(first.next).toHaveBeenCalledTimes(1)
    expect(first.res.status).not.toHaveBeenCalled()
    expect(first.headers["RateLimit-Limit"]).toBe("2")
    expect(first.headers["RateLimit-Remaining"]).toBe("1")
    expect(second.next).toHaveBeenCalledTimes(1)
    expect(second.headers["RateLimit-Remaining"]).toBe("0")

    expect(third.next).not.toHaveBeenCalled()
    expect(third.res.status).toHaveBeenCalledWith(429)
    expect(third.res.json).toHaveBeenCalledWith({ message: "Slow down" })
    expect(third.headers["Retry-After"]).toBeDefined()
  })

  it("tracks clients separately and assigns independent prefixes", () => {
    const middleware = createRateLimitMiddleware({
      keyPrefix: "test",
      windowMs: 60_000,
      maxRequests: 1,
    })
    const otherMiddleware = createRateLimitMiddleware({
      keyPrefix: "other",
      windowMs: 60_000,
      maxRequests: 1,
    })

    const first = createContext("203.0.113.10")
    const second = createContext("203.0.113.11")
    const latest = createContext("203.0.113.10")

    callMiddleware(middleware, first)
    callMiddleware(middleware, second)
    callMiddleware(otherMiddleware, latest)

    expect(first.next).toHaveBeenCalledTimes(1)
    expect(second.next).toHaveBeenCalledTimes(1)
    expect(latest.next).toHaveBeenCalledTimes(1)
  })

  it("resets the bucket after the window expires", () => {
    let now = 1_000_000
    jest.spyOn(Date, "now").mockImplementation(() => now)

    const middleware = createRateLimitMiddleware({
      keyPrefix: "test",
      windowMs: 60_000,
      maxRequests: 1,
    })

    const first = createContext()
    const blocked = createContext()
    callMiddleware(middleware, first)
    callMiddleware(middleware, blocked)
    expect(blocked.res.status).toHaveBeenCalledWith(429)

    now += 60_001
    const afterWindow = createContext()
    callMiddleware(middleware, afterWindow)
    expect(afterWindow.next).toHaveBeenCalledTimes(1)
  })

  it("supports a custom key generator", () => {
    const middleware = createRateLimitMiddleware({
      keyPrefix: "test",
      windowMs: 60_000,
      maxRequests: 1,
      keyGenerator: (req) =>
        String((req.headers as Record<string, string>)["x-cart-id"] ?? "missing"),
    })

    const first = {
      ...createContext(),
      req: {
        ip: "203.0.113.10",
        headers: { "x-cart-id": "cart_1" },
      } as unknown as MedusaRequest,
    }
    const second = {
      ...createContext(),
      req: {
        ip: "203.0.113.10",
        headers: { "x-cart-id": "cart_2" },
      } as unknown as MedusaRequest,
    }

    callMiddleware(middleware, first)
    callMiddleware(middleware, second)

    expect(first.next).toHaveBeenCalledTimes(1)
    expect(second.next).toHaveBeenCalledTimes(1)
  })
})
