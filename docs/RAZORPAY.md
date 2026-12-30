# Razorpay Payment Integration — Plan & Progress Tracker

- **Status:** In progress - Phases 0-5 and 7 complete (optional T5.4 skipped); Phase 6 T6.1-T6.8 complete in Razorpay test mode (T6.9 live go-live deferred pending explicit sign-off). Webhook hardening (raw-body HMAC, DB-unique event dedupe, non-secret logging), webhook-first authorization, positive-amount enforcement, safe rejection logging, and endpoint rate limiting are implemented and verified; 99 unit + 15 module integration tests passing (9 Razorpay + 6 razorpay-webhook)
- **Last updated:** 2026-12-28
- **Branch:** `sandev`
- **Backend:** `@scaper_choice/backend` — Medusa 2.23.0, Bun 1.4.4, PostgreSQL
- **Frontend:** `@scaper_choice/frontend` — Vite+ React SPA (no Next.js, no Medusa JS SDK)
- **Approach:** Fresh custom Payment Module Provider (community package rejected; see §1)

---

## 1. Decision: build fresh, do not reuse `@sgftech/payment-razorpay`

The only listed community integration, [`@sgftech/payment-razorpay`](https://www.npmjs.com/package/@sgftech/payment-razorpay)
(`SGFLabs/payment-razorpay`), was evaluated from source and the published tarball (`2.1.11`):

| Finding | Detail |
| --- | --- |
| Maintenance | GitHub repo **archived May 16, 2025**; last npm publish **Nov 5, 2024** |
| Provenance | `CHANGELOG.md` is for `@medusajs/payment-stripe` — a renamed v1 Stripe provider |
| Medusa v2 API | Uses v1 positional signatures (`initiatePayment(input: CreatePaymentProviderSession)`, `context.extra`); Medusa 2.23 passes a single input object with `data`/`context` → fails at runtime |
| Amount bug | `parseInt(amount)` then divide by 100 then `* 100 * 100` for INR — only works for whole-rupee INR, wrong for paise and non-INR |
| Security | Payment signature helper exists but is never called in `authorizePayment` |
| Storefront | Next.js-only guide using `react-razorpay`; example `callback_url` points to `/razorpay/hooks`, a route the package never ships |
| Gaps | README marks capture and refund as untested; `deletePayment` returns an unsupported error |

Only ideas are reused: option naming (`key_id`, `key_secret`, `webhook_secret`, `auto_capture`,
optional `razorpay_account` → `X-Razorpay-Account` header) and the webhook URL convention.

---

## 2. Scope

### In scope
- Custom Payment Module Provider inside the Medusa app (`backend/src/modules/razorpay/`).
- Razorpay **Standard Checkout** flow: Orders API on the server + `checkout.js` in the SPA.
- Provider operations: initiate, update, authorize (server-side signature verification),
  capture (auto or manual), refund (full/partial), retrieve, status, webhook handling,
  safe no-op cancel/delete.
- Storefront Razorpay step inside the existing checkout review step.
- Automated tests and end-to-end verification against Razorpay test mode.

### Out of scope (v1)
- Saved payment methods / customers / account holders (Razorpay Customer API, tokens).
- Subscriptions, Payment Links, hosted Magic Checkout pages.
- Split or partial payments (Medusa standard flow always uses the payment collection's full amount).
- COD convenience fees, Magic Checkout.
- Admin dashboard UI extensions (the provider appears in Region settings automatically once registered).

---

## 3. How Medusa 2.23 calls the provider

Facts from the `medusa-docs` MCP guide (verified against docs for v2.17.2+ / v2.22.1+):

1. **Session first, then provider.** Medusa persists a `PaymentSession`, then calls
   `initiatePayment(input)`. It injects `session_id` into `input.data`, but **does not persist it for you** —
   the provider must return `session_id` inside its returned `data`.
2. **`data` is public.** Whatever `initiatePayment` returns in `data` is reachable from the storefront.
   Never put secrets or raw SDK responses in it — use flat, named fields only.
3. **Amounts are major units.** Medusa passes `input.amount` as `BigNumberInput` (e.g. `10.5` = ₹10.50).
   Razorpay expects integer minor units. Convert with `defaultCurrencies[currency_code].decimal_digits`
   from `@medusajs/framework/utils` — never hardcode `* 100`.
   For 3-decimal currencies (KWD, BHD, OMR…), Razorpay requires the last digit to be `0`
   (e.g. 99.991 KWD → `99990`, not `99991`).
4. **Client-collected data (v2.22.1+).** Storefront calls
   `POST /store/payment-collections/:id/payment-sessions/:session_id` with body
   `{ "client_data": { ... } }`. Medusa stores it under `PaymentSession.data.client` and calls the
   provider's `updatePayment(input)` with `input.data.client` populated. The provider owns the rest
   of `data`; the session status must be `pending`, `requires_more`, or `error` for this route.
   The existing helper `commerce.store.payment.updatePaymentSession(collectionId, sessionId, body, {}, headers)`
   in `frontend/src/lib/api/client.ts` posts `body` directly, so pass `{ client_data: { ... } }`.
5. **Payment signature verification is mandatory.** Checkout.js returns
   `razorpay_payment_id`, `razorpay_order_id`, `razorpay_signature`. Verify on the server:
   `HMAC_SHA256(order_id + "|" + payment_id, key_secret) === signature`, using the **server-stored**
   `razorpay_order_id` (never the client value).
6. **Webhooks are built in.** Core mounts `POST /hooks/payment/:provider`. Use
   `/hooks/payment/razorpay_razorpay` (the `pp_` prefix stripped) — **do not create an API route**
   under `backend/src/api/hooks/payment/`. Header: `X-Razorpay-Signature`; verify
   `HMAC_SHA256(raw_body, webhook_secret)` against `payload.rawData` (raw bytes, not parsed JSON).
7. **Webhook actions.** Use `PaymentActions` enum members: `AUTHORIZED` (authorizes session),
   `SUCCESSFUL` (capture/settled), `FAILED` (signature failure and explicit decline events),
   `NOT_SUPPORTED` (unknown events, missing correlation data). Only `AUTHORIZED` and `SUCCESSFUL`
   drive Medusa state in core today; do not build flows that depend on `FAILED`/`CANCELED` changing
   state in core.
8. **Correlation key.** `session_id` is the only join key. Write it into the Razorpay order's
   `notes.session_id` and `receipt` at initiate time, and read it back in `getWebhookActionAndData`.
9. **No hosted redirect race.** Checkout.js is an inline modal with a JS `handler`; the storefront
   confirms synchronously by updating the session and completing the cart. Webhook delivery is a
   redundant/async path and may arrive later or out of order — provider methods must be idempotent.
10. **Guest checkout.** `context.customer` / `context.account_holder` are undefined for guests.
    The provider must not require them; anything needed from the storefront travels in session `data`
    or `data.client` (public — no secrets).

### Checkout flow

```text
Storefront (Vite SPA)               Medusa backend                      Razorpay
        |                                  |                                |
        |-- initiate payment session ----->|                                |
        |                                  |-- orders.create -------------->|
        |                                  |<-- order_id ------------------ |
        |<-- session.data {order_id, ...} -|                                |
        |-- open checkout.js(order_id) ------------------------------------>|
        |                                  |   customer pays in modal       |
        |<-- handler {payment_id, order_id, signature} ---------------------|
        |-- updatePaymentSession(client_data) -->|                         |
        |                                  |   updatePayment stores fields  |
        |-- complete cart ---------------->|                         |
        |                                  |   authorizePayment:            |
        |                                  |   verify signature, fetch ---->|
        |                                  |   payment, capture if auto --->|
        |<-- order created ----------------|                                |
        |                                  |<-- webhook authorized/captured/|
        |                                  |    failed (redundant path)     |
```

### Webhook hardening

The core Medusa webhook route is kept, with a custom hardening layer wired through
`backend/src/api/middlewares.ts` for `POST /hooks/payment/razorpay_razorpay`:

- **Raw body preserved:** route middleware configures `bodyParser: { preserveRawBody: true }`.
  Signatures are verified with timing-safe HMAC-SHA256 over the original raw bytes, never over
  re-serialized parsed JSON.
- **DB-unique event dedupe:** `backend/src/modules/razorpay-webhook` persists accepted
  `x-razorpay-event-id` values in `razorpay_webhook_event.event_id` (`UNIQUE` constraint).
  Duplicate event IDs short-circuit with HTTP 200 `OK` before the core route runs, preventing
  duplicate orders/emails/fulfillment/wallet effects.
- **Fail-closed validation:** invalid signature, missing `x-razorpay-event-id`, or missing raw body
  returns HTTP 400 and does not enter the core route.
- **Retry safety:** the accepted event ID is released if the core route finishes with status >= 400,
  so Razorpay can retry a failed processing attempt.
- **Provider defense in depth:** `getWebhookActionAndData` still verifies the raw-body signature and
  returns `PaymentActions.FAILED` on failure; invalid requests are normally rejected earlier by the
  middleware.
- **Safe logging:** webhook logs include non-secret metadata (event ID, event name, action, payment
  ID, session ID) and never log the signature header, raw body, or secrets.

---

## 4. Configuration & data contracts

### Provider options (`medusa-config.ts` → payment provider `options`)

| Option | Env var | Required | Default | Notes |
| --- | --- | --- | --- | --- |
| `key_id` | `RAZORPAY_KEY_ID` | yes | — | Razorpay Key ID (test or live) |
| `key_secret` | `RAZORPAY_KEY_SECRET` | yes | — | Secret; server only |
| `webhook_secret` | `RAZORPAY_WEBHOOK_SECRET` | yes | — | Secret set when creating the dashboard webhook |
| `auto_capture` | `RAZORPAY_AUTO_CAPTURE` | no | `true` | `"false"` disables immediate capture in `authorizePayment` |
| `razorpay_account` | `RAZORPAY_ACCOUNT` | no | — | Sent as `X-Razorpay-Account` header when set |

Validation: `validateOptions` throws `MedusaError(INVALID_DATA, ...)` if `key_id`, `key_secret`, or
`webhook_secret` is missing. Provider id becomes **`pp_razorpay_razorpay`**
(`identifier = "razorpay"`, config `id = "razorpay"`). The built-in `pp_system_default`
provider remains available.

### PaymentSession `data` contract (flat, named fields, no secrets)

| Field | Set in | Meaning |
| --- | --- | --- |
| `session_id` | `initiatePayment` (echoed) | Medusa PaymentSession id — join key; also in Razorpay order `notes.session_id` and `receipt` |
| `razorpay_order_id` | `initiatePayment` / `updatePayment` | Razorpay Order id (`order_...`) |
| `razorpay_payment_id` | `updatePayment` (from `data.client`) | Razorpay Payment id (`pay_...`) |
| `razorpay_signature` | `updatePayment` (from `data.client`) | Checkout.js payment signature |
| `status` | all | Last known Razorpay order/payment status |
| `currency_code` | `initiatePayment` | Uppercase ISO code used for the order |
| `amount_in_minor` | `initiatePayment` | Integer minor-unit amount sent to Razorpay |
| `refund_ids` | `refundPayment` | `string[]` of Razorpay refund ids (omitted until first refund) |

### Status mapping

| Razorpay payment/order status | Provider `PaymentSessionStatus` | Notes |
| --- | --- | --- |
| payment `captured` | `captured` | Settled |
| payment `authorized` | `authorized` (or `captured` after auto-capture) | |
| payment `created` / `pending` | `pending` | Not order-placeable |
| payment `failed` | `error` | |
| order `paid` (in `getPaymentStatus`) | `authorized` | Capture signal comes from `payment.captured` webhook/capturePayment |
| order `created` / `attempted` | `pending` | |
| transient lookup error in `getPaymentStatus` | `pending` | Never throw from status lookup |

---

## 5. File map

### Backend — create
| File | Purpose |
| --- | --- |
| `backend/src/modules/razorpay/service.ts` | `RazorpayPaymentProviderService extends AbstractPaymentProvider<Options>` |
| `backend/src/modules/razorpay/index.ts` | `ModuleProvider(Modules.PAYMENT, { services: [RazorpayPaymentProviderService] })` |
| `backend/src/modules/razorpay/constants.ts` | Provider identifier, session-data keys, webhook events, header names |
| `backend/src/modules/razorpay/utils.ts` | Amount conversion, positive-amount validation, signature verification, header lookup helpers |
| `backend/src/lib/rate-limit.ts` | In-memory fixed-window rate limiter for sensitive payment, webhook, and auth routes |
| `backend/src/modules/razorpay/__tests__/service.unit.spec.ts` | Unit tests (amount conversion, signatures, header lookup, mapping) |
| `backend/src/modules/razorpay/__tests__/service.integration.spec.ts` | Module integration tests through the Payment module (mock Razorpay SDK) |
| `backend/src/modules/razorpay-webhook/models/razorpay-webhook-event.ts` | Data model with DB-unique `event_id` for webhook dedupe |
| `backend/src/modules/razorpay-webhook/service.ts` | `acceptWebhook` / `forgetWebhookEvent` persistence service |
| `backend/src/modules/razorpay-webhook/middleware.ts` | Raw-body signature + event-ID idempotency middleware for the core webhook route |
| `backend/src/modules/razorpay-webhook/utils.ts` | Unique-constraint and mapped Medusa duplicate-error detection |
| `backend/src/modules/razorpay-webhook/migrations/` | Generated migration for `razorpay_webhook_event` |
| `backend/src/modules/razorpay-webhook/__tests__/` | Middleware unit tests + module integration tests |

### Backend — modify
| File | Change |
| --- | --- |
| `backend/package.json`, `bun.lock` | Add `razorpay` dependency (via `bun add razorpay` only) |
| `backend/medusa-config.ts` | Register payment module provider and `razorpayWebhook` dedupe module |
| `backend/src/api/middlewares.ts` | Preserve raw body and run webhook hardening middleware on the Razorpay webhook route; apply rate limits to webhook, payment-session, checkout-completion, and auth login/register routes |
| `backend/src/modules/razorpay/service.ts` | Non-secret webhook metadata logging (raw-body HMAC verification retained) |
| `backend/.env.template` | Document `RAZORPAY_*` variables |
| `backend/.env` | Local test values only (never committed) |
| `backend/AGENTS.md` | Note the custom provider in key locations (optional, Phase 7) |

### Frontend — create
| File | Purpose |
| --- | --- |
| `frontend/src/lib/razorpay.ts` | Provider id, Checkout.js URL constant, copy, local types, lazy script loader (deviation from T4.1's static `index.html` script) |
| `frontend/src/modules/checkout/components/razorpay-checkout/index.tsx` | Opens Checkout.js, handles success/failure/dismiss, updates session, places order (uses existing empty directory) |

### Frontend — modify
| File | Change |
| --- | --- |
| `frontend/src/lib/constants.tsx` | Add `pp_razorpay_razorpay` to `paymentInfoMap` |
| `frontend/src/lib/data/payment.ts` | Add `updatePaymentSessionClientData` helper (body `{ client_data }`) |
| `frontend/src/modules/checkout/components/payment-button/index.tsx` | Render Razorpay checkout component when active session provider is Razorpay |
| `frontend/src/modules/checkout/components/error-message/index.tsx` | Use design token `text-danger` instead of hardcoded `text-rose-500` |
| `frontend/.env.example` | Document `VITE_RAZORPAY_KEY_ID` |
| `frontend/.env` | Local value (never committed) |
| `frontend/AGENTS.md` | Reflect that client-side Razorpay checkout UI now exists (Phase 7) |

### Documentation — modify
| File | Change |
| --- | --- |
| `docs/DEPLOYMENT-SECRETS.md` | List Razorpay env vars for backend hosting and Cloudflare Pages build |
| `backend/AGENTS.md`, `frontend/AGENTS.md` | Note the provider/checkout integration and public key handling |

### Placeholder directories (cleanup done in Phase 7)
- `frontend/src/modules/checkout/components/razorpay-checkout/` — **used** for the component.
- `backend/src/modules/razorpay/{migrations,models,providers}` and
  `backend/src/api/hooks/payment/{__tests__,[provider]}` — **removed** (provider has no data
  model/migration; webhook route ships with core).

---

## 6. Progress tracker

| Phase | Done | Total |
| --- | --- | --- |
| 0. Discovery & decisions | 4 | 4 |
| 1. Backend dependency & provider skeleton | 4 | 4 |
| 2. Provider method implementations | 10 | 10 |
| 3. Registration & configuration | 3 | 3 |
| 4. Storefront checkout | 8 | 8 |
| 5. Automated tests | 3 | 4 |
| 6. Razorpay setup & E2E verification | 3 | 9 |
| 7. Cleanup & documentation | 4 | 4 |
| **Total** | **39** | **46** |

Update the checkboxes below and this table as tasks complete.

---

## 7. Detailed step-by-step tasks

### Phase 0 — Discovery & decisions

- [x] **T0.1** Research the Medusa v2 Payment Module Provider contract using the `medusa-docs` MCP
      (`get_payment_provider_integration_guide` for Razorpay + `ask_medusa_question`).
- [x] **T0.2** Evaluate `@sgftech/payment-razorpay` source and npm tarball; decide to build fresh (§1).
- [x] **T0.3** Confirm open decisions: auto-capture default, currency scope, cancel behavior,
      placeholder directory cleanup (see §11).
- [x] **T0.4** Sign off this plan; then begin Phase 1.

### Phase 1 — Backend dependency & provider skeleton

- [x] **T1.1** From `backend/`, install the official Node SDK: `bun add razorpay`.
      Commit only `backend/package.json` + `bun.lock` changes. Do not add a second lockfile.
- [x] **T1.2** Create `backend/src/modules/razorpay/index.ts`:
      `ModuleProvider(Modules.PAYMENT, { services: [RazorpayPaymentProviderService] })`.
      No data models, no migrations.
- [x] **T1.3** Create `backend/src/modules/razorpay/service.ts`:
      - `type Options = { key_id: string; key_secret: string; webhook_secret: string; auto_capture?: boolean; razorpay_account?: string }`
      - `static identifier = "razorpay"`
      - `static validateOptions(options)` → throw `MedusaError(INVALID_DATA, ...)` when required options missing
      - `constructor(container: InjectedDependencies, options)` → `super(container, options)`,
        `this.logger_ = container.logger`, `this.options_ = { auto_capture: true, ...options }`,
        create `new Razorpay({ key_id, key_secret, headers: razorpay_account ? { "X-Razorpay-Account": razorpay_account } : undefined })`
      - No `any` in signatures; use types from `@medusajs/framework/types`.
- [x] **T1.4** Add amount helpers in the module (private methods or `utils.ts`):
      - `toMinorUnits(amount, currencyCode): number` using
        `defaultCurrencies[code.toUpperCase()].decimal_digits` via `BigNumber`
      - `toMajorUnits(minorAmount, currencyCode): BigNumber` for webhooks
      - 3-decimal currencies: round to a multiple of 10 (last digit `0`, per Razorpay docs)
      - Unknown currency → throw `MedusaError(INVALID_DATA, ...)`

### Phase 2 — Provider method implementations

Implement all 10 methods with exact Medusa 2.23 input/output types imported from
`@medusajs/framework/types` (`InitiatePaymentInput/Output`, `AuthorizePaymentInput/Output`,
`CapturePaymentInput/Output`, `CancelPaymentInput/Output`, `RefundPaymentInput/Output`,
`DeletePaymentInput/Output`, `RetrievePaymentInput/Output`, `UpdatePaymentInput/Output`,
`GetPaymentStatusInput/Output`, `ProviderWebhookPayload`, `WebhookActionResult`).
Verify exact type names against the installed 2.23 package before coding.

- [x] **T2.1 `initiatePayment(input)`**
      - Read `session_id = input.data?.session_id`; throw `INVALID_DATA` if missing.
      - Compute `amount_in_minor = toMinorUnits(input.amount, input.currency_code)`; uppercase currency.
      - `razorpay.orders.create({ amount: amount_in_minor, currency, receipt: session_id, notes: { session_id } })`.
        Receipt must be ≤ 40 ASCII chars and unique — `session_id` satisfies both.
      - Return `{ id: order.id, data: { session_id, razorpay_order_id: order.id, status: order.status, currency_code: currency, amount_in_minor } }`.
        **`session_id` must be echoed.**
      - Wrap SDK errors in `MedusaError(UNEXPECTED_STATE, ...)`.

- [x] **T2.2 `updatePayment(input)`**
      - Case A — `input.data?.client` present (from Update Payment Session route):
        - Extract and validate `razorpay_payment_id`, `razorpay_order_id`, `razorpay_signature` (strings).
        - Require `razorpay_order_id === input.data.razorpay_order_id`; otherwise throw `INVALID_DATA`.
        - Persist `razorpay_payment_id` and `razorpay_signature` as top-level fields; do not spread
          arbitrary extra keys from `client` into persisted `data`.
        - Return `{ data: { ...input.data, razorpay_payment_id, razorpay_signature } }`.
      - Case B — amount or currency changed:
        - Compare `toMinorUnits(input.amount, input.currency_code)` vs `data.amount_in_minor` and
          uppercased `input.currency_code` vs `data.currency_code`.
        - If changed: Razorpay order amount is immutable — create a **new** order (same `session_id`
          receipt/notes), clear stale `razorpay_payment_id`/`razorpay_signature`, return fresh flat data.
      - Case C — nothing changed: return `{ data: input.data }`.
      - Never call `orders.create` when client data is being attached.

- [x] **T2.3 `authorizePayment(input)`**
      - Read persisted fields: `session_id`, `razorpay_order_id`, optional `razorpay_payment_id` /
        `razorpay_signature`, `amount_in_minor`, `currency_code`. Missing required field → `INVALID_DATA`.
      - When both client payment id and signature are present, verify payment signature:
        `HMAC_SHA256(`${razorpay_order_id}|${razorpay_payment_id}`, key_secret)` compared to
        `razorpay_signature` with `crypto.timingSafeEqual`. Invalid → throw
        `MedusaError(UNEXPECTED_STATE, "Invalid Razorpay payment signature")` (do not create a payment).
        A client payment id without a signature (server-reconciled data) is fetched directly from
        Razorpay and checked below; a signature without a payment id → `INVALID_DATA`.
      - Webhook-first path (no client payment id/signature): resolve the payment from Razorpay via
        `orders.fetchPayments(razorpay_order_id)`, requiring `order_id === razorpay_order_id`,
        `amount === amount_in_minor`, matching currency and status `authorized`/`captured`
        (prefer `captured`), then persist the resolved `razorpay_payment_id`/status. If none is
        found yet, return `{ status: "pending", data }`.
      - For the client paths, `payments.fetch(razorpay_payment_id)`; in all cases assert
        `payment.order_id === razorpay_order_id`, `payment.amount === amount_in_minor`,
        `payment.currency.toUpperCase() === currency_code`; mismatch → throw.
      - Map result:
        - `captured` → `{ status: "captured", data: { ...data, status: "captured" } }`
        - `authorized` and `auto_capture` → `payments.capture(payment_id, amount_in_minor, currency_code)`,
          then `{ status: "captured", data: { ...data, status: "captured" } }`
        - `authorized` and not `auto_capture` → `{ status: "authorized", data: { ...data, status: "authorized" } }`
        - `created` → `{ status: "pending", data }` (do not use `pending_authorization` unless async methods are explicitly in scope)
        - `failed` → `{ status: "error", data: { ...data, status: "failed" } }`
      - Be idempotent: an already-captured payment must not throw or double-capture.

- [x] **T2.4 `capturePayment(input)`**
      - Read `razorpay_payment_id`, `amount_in_minor`, `currency_code` from `input.data`
        (throw `INVALID_DATA` if missing — never default).
      - If `input.data.status === "captured"` already → return `{ data: input.data }`.
      - `payments.capture(payment_id, amount_in_minor, currency_code)`.
      - Return `{ data: { ...input.data, status: "captured" } }`.
      - Wrap errors (except already-captured, which should resolve by re-fetching status).

- [x] **T2.5 `refundPayment(input)`**
      - Read `razorpay_payment_id`, `currency_code`; throw `INVALID_DATA` if missing.
      - `amount_in_minor = toMinorUnits(input.amount, currency_code)` (supports partial refunds).
      - `payments.refund(payment_id, { amount: amount_in_minor, notes: { session_id } })`.
      - Return `{ data: { ...input.data, status: "refunded", refund_ids: [...(input.data.refund_ids ?? []), refund.id] } }`.
        (Keep `status` semantics clear: a partial refund does not make the whole payment refunded;
        prefer leaving `status` as `"captured"` and only appending `refund_ids` unless fully refunded.)

- [x] **T2.6 `cancelPayment(input)` / `deletePayment(input)`**
      - Razorpay has no void/cancel endpoint for an authorized-only payment and no delete endpoint
        for orders. Both methods are safe no-ops: return `{ data: input.data }`.
      - `deletePayment` must not return `{}` — that would wipe persisted data.
      - Note: uncaptured authorizations are auto-refunded by Razorpay after the capture window.

- [x] **T2.7 `retrievePayment(input)`**
      - If `data.razorpay_payment_id` exists → `payments.fetch`; else if `data.razorpay_order_id`
        exists → `orders.fetch`; else throw `INVALID_DATA`.
      - Return `{ data: { ...input.data, status: fetched.status } }` (flat mapped fields only;
        never spread the raw SDK response).

- [x] **T2.8 `getPaymentStatus(input)`**
      - If `razorpay_payment_id` exists → `payments.fetch`; else `orders.fetch(razorpay_order_id)`.
      - Map per §4 status table (`captured`→`captured` is fine for payments; `paid` order → `authorized`).
      - On any transient lookup error → return `{ status: "pending" }` (never throw).

- [x] **T2.9 `getWebhookActionAndData(payload)`**
      - Destructure `{ data, rawData, headers }` from `payload`.
      - Read `x-razorpay-signature` (case-insensitive; handle string | string[] | undefined).
      - Verify `HMAC_SHA256(rawData.toString("utf8"), webhook_secret)` against header using
        `crypto.timingSafeEqual`. Missing header or mismatch → `{ action: PaymentActions.FAILED }`
        (never throw).
      - Map event names from `data.event`:
        - `payment.authorized` → `PaymentActions.AUTHORIZED`
        - `payment.captured` → `PaymentActions.SUCCESSFUL`
        - `payment.failed` → `PaymentActions.FAILED`
        - anything else → `{ action: PaymentActions.NOT_SUPPORTED }`
      - Correlate: `payment.entity.notes.session_id`; if absent, fetch
        `orders.fetch(payment.entity.order_id)` and use `order.receipt` or `order.notes.session_id`.
        Missing session id, or order-fetch failure → `{ action: PaymentActions.NOT_SUPPORTED }`.
        (For `payment.failed` with no session id → `NOT_SUPPORTED`; `FAILED` is only for signature
        failures and explicit decline events with correlation.)
      - Amount: convert `payment.entity.amount` (minor) to major with `toMajorUnits(..., currency)`
        and return `data: { session_id, amount: new BigNumber(major) }`.
      - Subscribe in the Razorpay dashboard to exactly these three events (one per transition).

- [x] **T2.10 Type & error-handling pass**
      - No `any` in method signatures or return types; use SDK types for SDK boundary values.
      - Wrap every caught Razorpay error in `MedusaError(UNEXPECTED_STATE, message)`.
      - Confirm every method returns the exact v2 output shape (e.g. `{ data }`, `{ status }`, `{ action, data? }`).

### Phase 3 — Registration & configuration

- [x] **T3.1** Register in `backend/medusa-config.ts` under `modules`:
      ```ts
      {
        resolve: "@medusajs/medusa/payment",
        options: {
          providers: [
            {
              resolve: "./src/modules/razorpay",
              id: "razorpay",
              options: {
                key_id: env("RAZORPAY_KEY_ID"),
                key_secret: env("RAZORPAY_KEY_SECRET"),
                webhook_secret: env("RAZORPAY_WEBHOOK_SECRET"),
                auto_capture: env("RAZORPAY_AUTO_CAPTURE") !== "false",
                razorpay_account: env("RAZORPAY_ACCOUNT"),
              },
            },
          ],
        },
      }
      ```
- [x] **T3.2** Add placeholders to `backend/.env.template` (no values):
      `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`,
      `RAZORPAY_AUTO_CAPTURE`, `RAZORPAY_ACCOUNT`. Put actual test keys in local `backend/.env`
      only — never commit or print them.
- [x] **T3.3** Run `cd backend && bun run lint` and `bun run build`; confirm the provider compiles,
      registers, and logs no option-validation errors on boot.

### Phase 4 — Storefront checkout

- [x] **T4.1** Load Checkout.js on demand from a centralized URL constant.
      - Deviation from the original static `<script>` tag in `frontend/index.html`: the script is
        lazy-loaded once via `loadRazorpayCheckout()` in `frontend/src/lib/razorpay.ts` (keeps the
        URL centralized and avoids loading Razorpay's script on non-checkout pages). Revisit if a
        CSP is added to `nginx.conf` later.
- [x] **T4.2** In `frontend/src/lib/constants.tsx`, add to `paymentInfoMap`:
      `[RAZORPAY_PROVIDER_ID]: { title: RAZORPAY_COPY.title, icon: <CreditCard /> }`
      (`pp_razorpay_razorpay`, title "Razorpay"). Keep `isManual` limited to `pp_system_default`.
      Also switched `error-message` from `text-rose-500` to the `text-danger` design token.
- [x] **T4.3** In `frontend/src/lib/data/payment.ts`, add
      `updatePaymentSessionClientData(cart, sessionId, clientData)`:
      - uses `commerce.store.payment.updatePaymentSession(cart.payment_collection!.id, sessionId, { client_data: clientData }, {}, headers)`
      - returns the route response (`{ payment_collection }`) and revalidates cart cache like
        `initiatePaymentSession`.
- [x] **T4.4** Build `frontend/src/modules/checkout/components/razorpay-checkout/index.tsx`:
      - Props: `cart` (and derived active pending Razorpay session from
        `cart.payment_collection?.payment_sessions`; match `provider_id === RAZORPAY_PROVIDER_ID`).
      - Read `session.data.razorpay_order_id`, `session.data.amount_in_minor`,
        `session.data.currency_code` (local typed shape; no `@medusajs/*` imports).
      - Read public key from `import.meta.env.VITE_RAZORPAY_KEY_ID`; disable button with a clear
        error if key/session data is missing.
      - On click, construct `new Razorpay({ key, amount, currency, name: STORE_NAME,
        description: "Order payment", order_id, notes: { session_id }, prefill: { name, email, contact }
        from cart shipping/billing address, handler, modal: { ondismiss, escape: true, backdropclose: false } })`
        and call `.open()`.
      - `handler(response)`:
        1. `await updatePaymentSessionClientData(cart, session.id, { razorpay_payment_id, razorpay_order_id, razorpay_signature })`
        2. `await placeOrder()` (existing helper → `commerce.store.cart.complete`, navigates to confirmation)
        3. On error → show message, reset loading state, keep cart.
      - `ondismiss` / `rzp.on("payment.failed", ...)`: show error text, reset loading, do not complete cart.
      - Button label/spinner consistent with existing `PaymentButton`; reuse `@modules/common/components/ui` `Button`.
      - Types/copy/loader live in `frontend/src/lib/razorpay.ts` (centralized instead of inline in the
        component); minimal local `Window.Razorpay` type declaration, no new dependency (`react-razorpay`
        not added).
- [x] **T4.5** In `frontend/src/modules/checkout/components/payment-button/index.tsx`:
      - Detect active pending session provider id; if `pp_razorpay_razorpay`, render the Razorpay
        component instead of the default `Place order` handler.
      - Keep existing behavior for `pp_system_default`/manual and all other providers unchanged.
      - Ensure the default `placeOrder` path does not fire for Razorpay without a successful modal handler.
- [x] **T4.6** Verify `frontend/src/modules/checkout/components/payment/index.tsx` works for Razorpay:
      - Selecting Razorpay calls `initiatePaymentSession` and moves to review
        (`Continue to review` → `step=review`), where `PaymentButton` appears.
      - Payment summary shows "Razorpay" via `getPaymentInfo`.
      - Switching to/from Razorpay deletes/recreates the session through Medusa's normal flow.
- [x] **T4.7** Add `VITE_RAZORPAY_KEY_ID` to `frontend/.env.example` and local `frontend/.env`
      (public key id only). Never put the key secret in the frontend.
- [x] **T4.8** Run `cd frontend && bun run check` and `bun run build`.
      - `bun run build` passes. `bun run check` reports only pre-existing formatting issues across the
        frontend checkout (CRLF/Prettier style vs oxfmt); targeted lint/type-check of the changed files
        reports 0 errors (one `use-medusa-error-not-generic-error` warning consistent with existing
        data modules). New files pass `vp fmt --check`.

### Phase 5 — Automated tests

- [x] **T5.1** Unit tests (`backend/src/modules/razorpay/__tests__/service.unit.spec.ts`):
      - amount conversion: INR whole + paise, zero-decimal JPY, 3-decimal KWD rounding rule
      - payment signature verification valid/invalid
      - webhook signature verification valid/invalid, raw-body usage
      - status mappings
      - plus provider method coverage (initiate/update/authorize/capture/refund/retrieve/status/webhooks)
      - `bun run test:unit` passes: 90 tests in 2 suites (Razorpay provider + razorpay-webhook).
- [x] **T5.2** Module integration tests using `moduleIntegrationTestRunner` from
      `@medusajs/test-utils` (needs live PostgreSQL):
      - `initiatePayment` echoes `session_id` and stores flat named fields
      - `updatePayment` stores `client` fields; amount change creates a new order
      - `getWebhookActionAndData` maps authorized/captured/failed and unknown → `NOT_SUPPORTED`;
        invalid signature → `FAILED` (does not throw); missing session id → `NOT_SUPPORTED`
      - mock `razorpay` SDK module in tests (existing `__mocks__` pattern)
      - implemented in `backend/src/modules/razorpay/__tests__/service.integration.spec.ts`
        (9 tests, including webhook-first authorization without client fields) plus
        `backend/src/modules/razorpay-webhook/__tests__/service.integration.spec.ts`
        (6 tests for raw-body HMAC, event-ID uniqueness and retry release). Note: Payment module
        persists `data` with `mergeObjectProperties`, so amount changes explicitly reset stale
        `razorpay_payment_id`/`razorpay_signature` to `null`.
- [x] **T5.3** Run: `cd backend && bun run test:unit` and (with a reachable PostgreSQL)
      `bun run test:integration:modules`.
      - `bun run test:unit` passes (90 tests, 2 suites).
      - `bun run test:integration:modules` passed against local Docker PostgreSQL
        (4 suites, 105 tests: 9 Razorpay integration + 6 razorpay-webhook integration +
        90 unit matched by the glob).
- [ ] **T5.4** Optional: HTTP integration test under `backend/integration-tests/http/` driving
      the checkout flow end-to-end with the mocked provider — only if DB/network setup is available.
      - Skipped for now (optional): no existing HTTP suite scaffold in the repo; the payment module
        integration suite covers provider persistence/correlation, and Phase 6 covers E2E.

### Phase 6 — Razorpay setup & end-to-end verification

- [x] **T6.1** Create/generate Razorpay **test mode** keys in the Razorpay Dashboard. Populate
      backend `.env` and frontend `.env` locally. Verify `RAZORPAY_AUTO_CAPTURE` choice.
      - Done locally: generated test-mode API key in Razorpay Dashboard (2FA completed), synced
        `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` in `backend/.env` and `VITE_RAZORPAY_KEY_ID` in
        `frontend/.env` without echoing secret values; Razorpay API auth check (`GET /v1/orders`)
        returned HTTP 200. `RAZORPAY_AUTO_CAPTURE` remains unset, so default is `true` for T6.4;
        it will be set to `false` for T6.5.
- [x] **T6.2** Start backend/frontend; open Medusa Admin → Settings → Regions → your region →
      payment providers, enable **Razorpay** (`pp_razorpay_razorpay`). Keep manual/system enabled if
      you still use it.
      - Done locally against Docker PostgreSQL: region `India` has `Razorpay (RAZORPAY)` and
        `System (DEFAULT)` enabled; backend on 8001 and frontend on 8000 both responding.
- [x] **T6.3** In Razorpay Dashboard → Developers → Webhooks, add:
      - URL: `https://<backend-host>/hooks/payment/razorpay_razorpay` (POST; no `pp_` prefix)
      - Active events: `payment.authorized`, `payment.captured`, `payment.failed`
      - Secret: same value as `RAZORPAY_WEBHOOK_SECRET`
      - Razorpay requires a public URL; localhost is blocked. Use staging or a tunnel (note:
        `ngrok.io` and several common tunneling domains are blacklisted by Razorpay; `zrok` is
        mentioned in their docs).
      - Done locally: enabled zrok v2.0.12 (`zrok2 share public http://127.0.0.1:8001`) and
        created an enabled Razorpay test-mode webhook at
        `https://x68u3ddcmjxm.shares.zrok.io/hooks/payment/razorpay_razorpay` with the three
        payment events and the same secret as `RAZORPAY_WEBHOOK_SECRET` (verified by SHA-256
        comparison without printing the secret). Public POST reached Medusa directly (Razorpay
        User-Agent bypasses zrok interstitial; probe returned Medusa `400 invalid signature` for a
        deliberately bad signature). Delivery verification is covered under T6.7.
- [x] **T6.4** Test successful checkout with Razorpay **test mode**:
      - Card `4100 2800 0000 1007` (any future expiry, random CVV) or UPI `success@razorpay`
      - Confirm: Razorpay order created with correct amount in paise; modal opens with order id;
        order placed after payment; `Payment` record associated with order; no secrets in
        `payment_session.data`.
      - Done locally: checkout created Razorpay order `order_UHN0uoOOrhHuaM` for amount `50900`
        paise (INR 509.00) with `receipt`/`notes.session_id`
        `payses_01MAXNVXK6W8H9F68Q2HPFTV0V`; Checkout modal opened with matching order id, amount,
        currency and session notes. The OpenCode browser blocks popups, so the test-mode card
        `4100 2800 0000 1007` payment was completed via Razorpay's mock-bank authenticate/submit
        endpoints (payment `pay_UHNF9R83bm1HM2`, status `captured` on the same order) and the
        captured Checkout success handler was invoked in the checkout tab with the resulting
        payment id, order id and valid signature. The storefront then called
        `POST /store/payment-collections/.../payment-sessions/...` and
        `POST /store/carts/.../complete`, navigating to `/order/order_01MAXQ2BK052VAQG8VEZ3W5J01/confirmed`.
        Medusa order `order_01MAXQ2BK052VAQG8VEZ3W5J01` (display ID 13) was created for
        `razorpay.customer@example.com`, linked to `pay_01MAXQ2CPYJTTN0YAGK51B6KAW` (₹509.00,
        `pp_razorpay_razorpay`, `captured_at` set). `payment_session.data` contains only flat
        fields (`session_id`, `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`,
        `status`, `currency_code`, `amount_in_minor`) and no secrets.
- [x] **T6.5** Test admin capture path (set `RAZORPAY_AUTO_CAPTURE=false`):
      - Checkout authorizes payment → order placed; Admin → Order → Capture → Payment shows captured;
        Razorpay dashboard shows captured.
      - Done locally: set `RAZORPAY_AUTO_CAPTURE=false` in `backend/.env`, rebuilt/restarted the
        backend. The provider now sends Razorpay order `payment.capture = "manual"` with
        `capture_options` (`automatic_expiry_period: 0`, `manual_expiry_period: 7200`,
        `refund_speed: "normal"`; Razorpay rejects `capture: "manual"` without these options).
        Fresh cart `cart_01MAXQNE83QSNH1QA72YBHVW5M`, payment session
        `payses_01MAXQNFSE9HMN2JMB7FACMES2`, Razorpay order `order_UHNY7oKDfSjFIS` (`50900` paise)
        completed via the same mock-bank card flow (`pay_UHNaHMsczKN06q`); after checkout the
        Razorpay payment remained `authorized` (`captured: false`), Medusa order #15
        `order_01MAXQVN9ZQ5Y7YJP8T6T0NPQ7` was placed (pending, awaiting payment capture), payment
        `pay_01MAXQVP43GQTNNVB4474CBS6M` had `captured_at = null` and no capture
        `order_transaction`. In Medusa Admin → Orders → #15 → Payments, clicking **Capture payment**
        → **Confirm** showed toast `Payment of ₹509.00 successfully captured`, order status
        `Captured`, Payments `Captured ₹509.00`, Paid Total `₹509.00 INR`, Outstanding `₹0.00 INR`
        (toast/Activity `Payment captured`). DB recorded `captured_at` and capture transaction
        `ordtrx_01MAXQX0H5PSB57CEC2MHX143A` (`reference: capture`, `reference_id:
        capt_01MAXQWYPEKFNWF2959JKZJBNR`); Razorpay API shows payment `status: captured`,
        `captured: true`, `fee: 1018`; the `payment.captured` webhook (`UHNcS7nMuoYQ6t`) returned
        200. (`payment.authorized` webhook `UHNbUjiENvdC9M` arrived before the frontend posted
        session data and logged `Missing "razorpay_payment_id" in payment session data` at the time;
        the storefront handler then authorized the session normally. This webhook-first race was
        later root-caused and fixed in `authorizePayment`; see the live re-verification in T6.7.)
- [x] **T6.6** Test refunds: full and partial refund from Medusa Admin → Payment; verify Razorpay
      refund created and `refund_ids` persisted; verify partial supports multiple refunds.
      - Done locally on order #15 (`order_01MAXQVN9ZQ5Y7YJP8T6T0NPQ7`), payment
        `pay_01MAXQVP43GQTNNVB4474CBS6M` (₹509.00 captured): created three Admin refunds via
        **Payments → Refund**: partial ₹100 (`ref_01MAXR09ZZ4NDVFQ2QJGZW21D5` /
        `rfnd_UHNeNxtHSV3msp`), second partial ₹200
        (`ref_01MAXS372XAZTA5RV4DGFYH0RM` / `rfnd_UHNyXAaMnWOujF`), and the remaining ₹209
        (`ref_01MAXS4AV11HMFPVFC9VNC5TVS` / `rfnd_UHNzAntFkuhnfs`). Payment data `refund_ids`
        accumulated all three Razorpay IDs; DB `refund` rows are `succeeded` and order transactions
        record capture `+509` with refunds `-100`, `-200`, `-209`. Razorpay payment went
        `amount_refunded: 30000` / `refund_status: "partial"` after two refunds, then
        `status: "refunded"`, `amount_refunded: 50900`, `refund_status: "full"` with all three
        refunds `processed` (`speed_processed: "normal"`). Admin order page shows `Refunded` and
        `Paid Total ₹0.00 INR` / `Credit Lines Total ₹509.00 INR` / `Outstanding ₹0.00 INR`.
        Observation: the Admin Create Refund dialog pre-filled `509.00` (the full captured amount)
        even after the first partial refund; operators must enter the desired partial amount
        manually for subsequent partial refunds.
- [x] **T6.7** Test webhooks:
      - Trigger test payment; confirm Razorpay webhook deliveries return 2xx and server logs show
        correct actions; replay a webhook event to confirm idempotency (no duplicate order/state
        corruption; duplicate event IDs return 200 `OK` without re-processing).
      - Send an invalid-signature payload to `/hooks/payment/razorpay_razorpay` and confirm it is
        rejected with HTTP 400 (no state change). Missing event ID / missing raw body also return 400.
      - Local pre-check against `http://127.0.0.1:8001/hooks/payment/razorpay_razorpay`: valid
        signed event -> 200, duplicate event ID -> 200, invalid signature -> 400, missing
        `x-razorpay-event-id` -> 400, tampered body with old signature -> 400, unknown signed event
        -> 200; only accepted event IDs persisted in `razorpay_webhook_event`.
      - Done locally: the test payment above produced real Razorpay webhook deliveries to
        `https://x68u3ddcmjxm.shares.zrok.io/hooks/payment/razorpay_razorpay`:
        `payment.authorized` (`UHNFn1gxRRmSpk`) and `payment.captured` (`UHNFnqb2hLrgJP`) both
        returned HTTP 200 and were persisted in `razorpay_webhook_event`; server logs show
        `Razorpay webhook accepted` and `Razorpay webhook mapped (... action=authorized ...)` /
        `(... action=captured ...)` with non-secret metadata only. (Those webhooks arrived before the
        handler-injected success in the popup-blocked browser flow, so the background subscriber
        logged `Missing "razorpay_payment_id" in payment session data`; the order was subsequently
        placed via the storefront handler path, and no order was created by the webhooks.)
        Public-tunnel hardening probes: replaying real event ID `UHNFn1gxRRmSpk` returned 200 `OK`
        with log `Razorpay webhook duplicate ignored` (no new row/order); invalid signature -> 400
        `Webhook Error: invalid signature`; missing `x-razorpay-event-id` -> 400
        `Webhook Error: missing event id`; tampered body with old signature -> 400 invalid
        signature; empty body -> 400 invalid signature; request with no body/content-type -> 400
        `Webhook Error: raw request body unavailable`; unknown signed `refund.created` event ->
        200 `OK` then `Razorpay webhook ignored: unsupported event`. Order count stayed 12 after
        probes; only the accepted unknown event added an `event_id` row (count 4 -> 5).
      - **Webhook-first root cause fix (live-verified):** a `payment.authorized` webhook can arrive
        and be processed before the storefront posts Razorpay client data to the session. Previously
        `authorizePayment` threw `Missing "razorpay_payment_id" in payment session data`; now, when
        client fields are absent, it resolves the Razorpay payment via
        `orders.fetchPayments(razorpay_order_id)` (matching order id, minor amount, currency and
        `authorized`/`captured` status, preferring `captured`) and persists the resolved
        `razorpay_payment_id`/status. Storefront `handleSuccess` still calls `placeOrder()` if
        `updatePaymentSessionClientData` fails because the session was already authorized.
        Live verification:
        - Order #16 (`order_01MAXSC55PDQ8AH5YMPY09EKPM`, cart
          `cart_01MAXS788R6QEXEFCFS4HEB6C4`, session
          `payses_01MAXS79TTV9K38CHEWE9E0MVS`, Razorpay order `order_UHO0s75qbxdcBe`): payment
          `pay_UHO2AkTEbZQz67` authorized via mock-bank; webhook `UHO3Y6v3eGWTr6`
          (`payment.authorized`) was accepted/mapped before any frontend handler call, mapping
          `action=authorized`; session became `authorized` with `data.razorpay_payment_id =
          pay_UHO2AkTEbZQz67`, cart `completed_at` set and order #16 created with no
          missing-payment-id error.
        - Order #17 (`order_01MAXSFG3CX5BGXGQEVG9VEGM3`, cart
          `cart_01MAXSDH18BQ114HAA3TVMG08B`, session `payses_01MAXSDJAAVVM542AH5EF0Q1BV`, Razorpay
          order `order_UHO4UB40aCLoiE`): payment `pay_UHO599TEYqGVqU` authorized; webhook
          `UHO5TfytpWQRH5` accepted/mapped before the handler and created order #17. Invoking the
          captured storefront handler then called `updatePaymentSessionClientData` and got expected
          HTTP 400 (`Payment session ... can't be updated because its status is authorized`), the
          component tolerated it and called `POST /store/carts/.../complete` (HTTP 200, returned
          existing order #17), and navigated to `/order/order_01MAXSFG3CX5BGXGQEVG9VEGM3/confirmed`
          with order count unchanged (no duplicate order).
- [x] **T6.8** Test failure paths: failed test payment / closing modal → error shown, cart remains
      intact, no order created; switching payment method after dismiss works.
      - Done locally with cart `cart_01MAXSGPM8XF5Y0F10NYYBGNGK` (total ₹509.00), payment collection
        `pay_col_01MAXSGQSSQD4PWFP2C3FK6D6Q`, Razorpay session
        `payses_01MAXSGQWJ6XKQG8VJN77G0QX2`, Razorpay order `order_UHO6JjTshc7vIt`.
        Razorpay test card `4100 2800 0006 0003` completed mock-bank Failure (`success=F`) creating
        payment `pay_UHO8nPzLtlvb6S` (`status: failed`, `error_code: BAD_REQUEST_ERROR`,
        `error_reason: payment_failed`). Checkout emitted `payment.failed`, the storefront showed
        `Please use another method` in `[data-testid="payment-error-message"]`; Razorpay webhook
        `payment.failed` (`UHO99NJZZiTwCp`) was accepted and persisted; `payment_session` stayed
        `pending` with `razorpay_order_id` intact, cart `completed_at` remained null, order count
        stayed 15, and no payment/order was created in Medusa.
        Checkout `modal.ondismiss` (the exact callback passed by the storefront; direct close-button
        clicks inside the cross-origin Checkout iframe are not reachable from the automation tool)
        showed `Payment was cancelled. You can try again.` and re-enabled Place order. After
        dismissing, Edit → payment method showed both Razorpay and Manual Payment; selecting
        Manual Payment replaced the session with `payses_01MAXSR5AARSYQQ33ATA8X5B6Q`
        (`provider_id: pp_system_default`, `pending`) and Continue to review showed Manual Payment
        with an enabled Place order button and no error (did not place the manual order).
- [ ] **T6.9** Go-live checklist (only after sign-off): generate live keys, update deployment env vars
      (Railway API: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`,
      `RAZORPAY_AUTO_CAPTURE`, `RAZORPAY_ACCOUNT`; Cloudflare Pages build: `VITE_RAZORPAY_KEY_ID`),
      recreate webhook in Razorpay **Live** mode with the production URL, verify a real low-value
      transaction, and confirm capture settings in Razorpay Dashboard.

### Phase 7 — Cleanup & documentation

- [x] **T7.1** Remove unused empty placeholder directories after confirmation:
      `backend/src/modules/razorpay/{migrations,models,providers}` and
      `backend/src/api/hooks/payment/{__tests__,[provider]}` (also removed now-empty
      `backend/src/api/hooks/payment` and `backend/src/api/hooks`).
      (Kept and used `frontend/src/modules/checkout/components/razorpay-checkout/`.)
- [x] **T7.2** Update docs:
      - `backend/.env.template` / `frontend/.env.example` (done in T3.2/T4.7)
      - `docs/DEPLOYMENT-SECRETS.md`: Razorpay env vars for backend hosting and Cloudflare Pages build
      - `frontend/AGENTS.md`: note the client-side Razorpay checkout component, lazy loader, and
        that `VITE_RAZORPAY_KEY_ID` is public
      - `backend/AGENTS.md`: mention `src/modules/razorpay` provider
      - Also refreshed the file map above.
- [x] **T7.3** Run final checks:
      - root `bun run lint`: passed (backend 0 errors / 24 pre-existing warnings; frontend lint
        passed with pre-existing warnings).
      - backend `bun run build`: passed.
      - frontend `bun run build`: passed.
      - root `bun run build`: passed.
      - backend `bun run test:unit`: 90/90 passed (2 suites); `bun run test:integration:modules`
        against local Docker PostgreSQL: 105/105 passed (4 suites: 9 Razorpay integration +
        6 razorpay-webhook integration + 90 unit matched by the glob).
      - frontend `bun run test`: 18/18 passed (3 files); `bunx tsc --noEmit`: passed.
      - `cd frontend && bun run check`: still exits non-zero on pre-existing formatting across the
        repo (232 files, CRLF/Prettier style vs oxfmt), including 4 previously existing modified
        files (`constants.tsx`, `data/payment.ts`, `payment-button`, `error-message`). The new files
        `src/lib/razorpay.ts` and `razorpay-checkout/index.tsx` are not flagged; type-check/lint
        report no new errors. Did not mass-reformat unrelated files.
- [x] **T7.4** Review `git status` / diff:
      - only intended files changed; no `.env` files tracked or modified (only `.env.template` /
        `.env.example`); no secrets found in changed/untracked files.
      - `bun.lock` includes `razorpay` plus a Bun-generated sync of the already-declared frontend
        `sonner` workspace dependency (unchanged `frontend/package.json`, not hand-edited).
      - `.opencode/opencode.jsonc` carries the pre-existing `medusa-docs` MCP entry from the
        environment setup, not part of the Razorpay code.
      - Removed CRLF-only diff noise from `backend/package.json` (now shows only the `razorpay` line).

---

## 8. Security checklist

- [x] `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` exist only in backend env/config; never
      in `PaymentSession.data`, logs, frontend, or git.
- [x] Payment signature verified server-side in `authorizePayment` using the **stored**
      `razorpay_order_id`; timing-safe comparison; mismatch rejects the payment. Webhook-first
      authorization (no client signature yet) resolves the payment from Razorpay's
      `orders.fetchPayments(stored_order_id)` and still requires matching order id, amount,
      currency and `authorized`/`captured` status.
- [x] Fetched Razorpay payment is checked against stored order id, amount (minor), and currency.
- [x] Zero, negative, fractional-minor, and otherwise non-positive amounts are rejected before any
      Razorpay order/refund/payment operation (`toMinorUnits` / `toMajorUnits`); stored
      `amount_in_minor` in `authorizePayment` / `capturePayment` must be a positive safe integer and
      stored currency must be INR. Medusa itself skips payment sessions for zero-total carts.
- [x] Suspicious payment rejections (invalid signature, mismatched order/amount/currency) log only
      non-secret metadata (session ID, order ID, payment ID) and never log signatures or secrets.
- [x] Webhook signature verified against `payload.rawData` (raw bytes) with timing-safe comparison;
      route middleware rejects invalid/missing signature or event ID with HTTP 400; provider still
      returns `PaymentActions.FAILED` on invalid signature as defense in depth and never throws.
- [x] Accepted `x-razorpay-event-id` values persisted with a DB-level unique constraint; duplicates
      return 200 without re-processing; failed core processing releases the event ID for retry.
- [x] Webhook logging carries only non-secret metadata (event ID/name, action, payment ID, session
      ID); signature values, raw body, and secrets are never logged.
- [x] Webhook correlation uses `notes.session_id` / order `receipt`; unknown or missing data →
      `NOT_SUPPORTED`.
- [x] Fixed-window rate limiting on `POST /hooks/payment/razorpay_razorpay` (300/min),
      `POST /store/payment-collections*` payment-session routes (60/min),
      `POST /store/carts/:id/complete` (30/min), and auth login/register (30 per 5 min) per client IP,
      returning HTTP 429 with `Retry-After`. In-memory per backend instance: for multi-instance
      deployments add a shared/edge limiter (provider WAF or Redis-backed store).
- [x] Manual-capture/refund/webhook-first flows preserved; checkout totals, order creation, and
      payment provider flows remain server-side (Medusa pricing/cart module + Payment Module).
- [x] Admin routes remain protected by Medusa's core admin auth; only the provider webhook route is
      public and it is HMAC + event-ID protected. Production requires HTTPS and explicit CORS
      origins (see `docs/DEPLOYMENT-SECRETS.md`).
- [x] No `any` in provider signatures; all inputs/outputs typed from `@medusajs/framework/types`.
- [x] `deletePayment` preserves input data; `initiatePayment` echoes `session_id`.

---

## 9. Risks & limitations

| Risk / limitation | Mitigation |
| --- | --- |
| Razorpay has no void/cancel API for authorized-only payments | `cancelPayment` is a no-op; uncaptured auth auto-refunds after Razorpay's capture timeout. Alternative: capture-then-refund if business requires immediate release |
| Razorpay order amounts are immutable | `updatePayment` creates a replacement order when cart amount/currency changes |
| 3-decimal currencies need last digit `0` | Explicit rounding helper per Razorpay docs |
| Non-INR currencies need international payments enabled on Razorpay account | Document in setup; surface Razorpay API error clearly |
| Razorpay auto-capture dashboard setting vs provider `auto_capture` | Provider captures explicitly when `auto_capture: true` if payment is still `authorized`; both paths handled idempotently |
| Webhook delivery can lag, duplicate, or arrive out of order | Storefront completion does not depend on webhooks; provider methods idempotent; raw-body HMAC verification; DB-unique event-ID dedupe; correlation checks |
| Localhost/tunnel webhooks restricted | Test webhooks on staging or a non-blacklisted tunnel (e.g. zrok) |
| In-memory rate limits are per backend instance | Run a shared Redis-backed limiter or edge/WAF rate limiting when scaling horizontally; keep limits aligned with traffic |
| No saved cards/customers, subscriptions, split payments | Explicitly out of scope for v1 |

---

## 10. Reference commands (run from repo root unless noted)

```bash
# Backend dependency
cd backend && bun add razorpay

# Backend checks
cd backend && bun run lint && bun run build
cd backend && bun run test:unit
cd backend && bun run test:integration:modules   # needs reachable PostgreSQL

# Frontend checks
cd frontend && bun run check && bun run build

# Root checks
bun run lint
```

---

## 11. Confirmed decisions

1. **Capture mode:** `auto_capture: true` — payments are captured during `authorizePayment`.
2. **Currencies:** INR only — non-INR sessions (and non-INR updates/captures/refunds) are rejected with `INVALID_DATA`.
3. **Cancel behavior:** `cancelPayment` is a no-op (`{ data: input.data }`); never captures on cancel.
4. **Placeholder directories:** remove the unused empty dirs
   (`backend/src/modules/razorpay/{migrations,models,providers}`,
   `backend/src/api/hooks/payment/{__tests__,[provider]}`); keep and use `frontend/.../razorpay-checkout/`.

## 12. Conventions for implementation

- No hardcoded copy/colors in new UI: copy lives in a central `lib` module, styling uses the
  existing Tailwind design tokens (`text-ink`, `text-ink-2`, `text-danger`, `border-line`, etc.),
  and buttons reuse the existing `Button` component / `buttonVariants`.
- Provider constants (identifier, event names, statuses, header names) live in one constants
  module (`backend/src/modules/razorpay/constants.ts`) rather than being repeated inline.
- Pure helpers (amount conversion, signature verification, header lookup) live in
  `backend/src/modules/razorpay/utils.ts` and are covered by unit tests.
- Unit tests are added alongside each phase and run before moving on.
