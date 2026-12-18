/** Where signed-out visitors land (the account index renders login). */
export const ACCOUNT_PATH = "/account"

/**
 * Resolves a post-login `?next=` target. Only same-origin absolute
 * paths are honoured; anything else (protocol-relative, external,
 * backslash tricks) falls back, so the parameter can't be used as an
 * open redirect.
 */
export function getSafeNextPath(search: string, fallback: string = ACCOUNT_PATH): string {
  const next = new URLSearchParams(search).get("next")
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return fallback
  }
  return next
}
