import { configureStoreSearch, defineMiddlewares } from '@medusajs/framework/http'
import { createRateLimitMiddleware } from '../lib/rate-limit'
import { razorpayWebhookIdempotencyMiddleware } from '../modules/razorpay-webhook/middleware'

const webhookRateLimit = createRateLimitMiddleware({
  keyPrefix: 'razorpay-webhook',
  windowMs: 60_000,
  maxRequests: 300,
  message: 'Too many payment webhook requests.',
})
const paymentSessionRateLimit = createRateLimitMiddleware({
  keyPrefix: 'store-payment-session',
  windowMs: 60_000,
  maxRequests: 60,
  message: 'Too many payment requests. Please try again shortly.',
})
const checkoutCompletionRateLimit = createRateLimitMiddleware({
  keyPrefix: 'store-complete-cart',
  windowMs: 60_000,
  maxRequests: 30,
  message: 'Too many checkout attempts. Please try again shortly.',
})
const authRateLimit = createRateLimitMiddleware({
  keyPrefix: 'auth-login',
  windowMs: 5 * 60_000,
  maxRequests: 30,
  message: 'Too many login attempts. Please try again later.',
})

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
  routes: [
    {
      method: ['POST'],
      matcher: '/hooks/payment/razorpay_razorpay',
      bodyParser: { preserveRawBody: true },
      middlewares: [webhookRateLimit, razorpayWebhookIdempotencyMiddleware],
    },
    {
      method: ['POST'],
      matcher: '/store/payment-collections',
      middlewares: [paymentSessionRateLimit],
    },
    {
      method: ['POST'],
      matcher: '/store/payment-collections/:id/payment-sessions',
      middlewares: [paymentSessionRateLimit],
    },
    {
      method: ['POST'],
      matcher: '/store/payment-collections/:id/payment-sessions/:session_id',
      middlewares: [paymentSessionRateLimit],
    },
    {
      method: ['POST'],
      matcher: '/store/carts/:id/complete',
      middlewares: [checkoutCompletionRateLimit],
    },
    {
      method: ['POST'],
      matcher: '/auth/:actor_type/:auth_provider',
      middlewares: [authRateLimit],
    },
    {
      method: ['POST'],
      matcher: '/auth/:actor_type/:auth_provider/register',
      middlewares: [authRateLimit],
    },
    {
      method: ['POST'],
      matcher: '/store/search',
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
  ],
})
