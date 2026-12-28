import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

export type RateLimitOptions = {
  keyPrefix: string
  windowMs: number
  maxRequests: number
  message?: string
  keyGenerator?: (req: MedusaRequest) => string
}

type RateLimitBucket = {
  count: number
  resetAt: number
}

const buckets = new Map<string, RateLimitBucket>()
const CLEANUP_THRESHOLD = 5000

function defaultKeyGenerator(req: MedusaRequest): string {
  return req.ip || req.socket?.remoteAddress || "unknown"
}

function cleanupExpired(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key)
    }
  }
}

export function createRateLimitMiddleware(options: RateLimitOptions) {
  const { keyPrefix, windowMs, maxRequests, message, keyGenerator } = options

  return function rateLimitMiddleware(
    req: MedusaRequest,
    res: MedusaResponse,
    next: MedusaNextFunction
  ): void {
    const now = Date.now()

    if (buckets.size > CLEANUP_THRESHOLD) {
      cleanupExpired(now)
    }

    const key = `${keyPrefix}:${(keyGenerator ?? defaultKeyGenerator)(req)}`
    let bucket = buckets.get(key)

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs }
      buckets.set(key, bucket)
    }

    bucket.count += 1
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((bucket.resetAt - now) / 1000)
    )

    res.setHeader("RateLimit-Limit", String(maxRequests))
    res.setHeader(
      "RateLimit-Remaining",
      String(Math.max(0, maxRequests - bucket.count))
    )
    res.setHeader("RateLimit-Reset", String(retryAfterSeconds))

    if (bucket.count > maxRequests) {
      res.setHeader("Retry-After", String(retryAfterSeconds))
      res.status(429).json({
        message: message ?? "Too many requests. Please try again later.",
      })
      return
    }

    next()
  }
}

export function resetRateLimitBuckets(): void {
  buckets.clear()
}
