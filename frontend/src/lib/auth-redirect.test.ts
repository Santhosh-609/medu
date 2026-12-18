import { describe, expect, it } from "vite-plus/test"

import { getSafeNextPath } from "./auth-redirect"

describe("getSafeNextPath", () => {
  it("honours internal paths", () => {
    expect(getSafeNextPath("?next=%2Fcheckout")).toBe("/checkout")
    expect(getSafeNextPath("?next=/account/orders/details/123")).toBe("/account/orders/details/123")
    expect(getSafeNextPath("?next=/cart")).toBe("/cart")
  })

  it("falls back without a next param", () => {
    expect(getSafeNextPath("")).toBe("/account")
    expect(getSafeNextPath("?other=1", "/shop")).toBe("/shop")
  })

  it("rejects external and protocol-relative targets", () => {
    expect(getSafeNextPath("?next=https://evil.example/phish")).toBe("/account")
    expect(getSafeNextPath("?next=//evil.example/phish")).toBe("/account")
    expect(getSafeNextPath("?next=%2F%5Cevil.example")).toBe("/account")
    expect(getSafeNextPath("?next=checkout")).toBe("/account")
  })
})
