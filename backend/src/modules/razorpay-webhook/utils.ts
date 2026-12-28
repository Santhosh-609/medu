import { MedusaError } from "@medusajs/framework/utils"

export function isUniqueConstraintError(error: unknown): boolean {
  let current: unknown = error

  for (let depth = 0; depth < 5 && current; depth++) {
    if (typeof current !== "object") {
      return false
    }

    const record = current as Record<string, unknown>
    const code = record.code ?? record.errno

    if (code === "23505" || code === 23505) {
      return true
    }

    if (
      typeof record.name === "string" &&
      /unique.*constraint|constraint.*unique/i.test(record.name)
    ) {
      return true
    }

    if (
      typeof record.message === "string" &&
      /duplicate key value violates unique constraint/i.test(record.message)
    ) {
      return true
    }

    current =
      record.cause ??
      record.parent ??
      record.originalError ??
      record.previousError
  }

  return false
}

export function isDuplicateWebhookEventError(error: unknown): boolean {
  if (isUniqueConstraintError(error)) {
    return true
  }

  // Medusa's dbErrorMapper converts PostgreSQL unique violations into a
  // user-facing MedusaError, so detect that mapped form as well.
  return (
    error instanceof MedusaError &&
    error.type === MedusaError.Types.INVALID_DATA &&
    /^Razorpay webhook event with event_id: [\s\S]+, already exists\.$/.test(
      error.message
    )
  )
}
