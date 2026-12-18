import { describe, expect, it } from "vite-plus/test"

import { CONTACT_INFO, CONTACT_MAP_EMBED_URL, getStoreStatus } from "./contact"

/** 2026-01-01 UTC times, converted to Asia/Kolkata (+5:30) in each case. */
const at = (utc: string) => new Date(utc)

describe("getStoreStatus", () => {
  it("is open in the morning session", () => {
    // 04:45 UTC = 10:15 IST
    expect(getStoreStatus(at("2026-01-01T04:45:00Z"))).toEqual({
      kind: "open",
      label: "Open now · Closes 8:00 PM",
    })
  })

  it("is on break in the afternoon", () => {
    // 08:45 UTC = 14:15 IST
    expect(getStoreStatus(at("2026-01-01T08:45:00Z"))).toEqual({
      kind: "break",
      label: "On break · Reopens 4:00 PM",
    })
  })

  it("is open again after the break", () => {
    // 12:00 UTC = 17:30 IST
    expect(getStoreStatus(at("2026-01-01T12:00:00Z")).kind).toBe("open")
  })

  it("is closed at night", () => {
    // 16:00 UTC = 21:30 IST
    expect(getStoreStatus(at("2026-01-01T16:00:00Z"))).toEqual({
      kind: "closed",
      label: "Closed · Opens 10:00 AM",
    })
  })
})

describe("CONTACT_MAP_EMBED_URL", () => {
  it("frames the configured store coordinates on Google Maps", () => {
    const { lat, lng } = CONTACT_INFO.location
    expect(CONTACT_MAP_EMBED_URL).toContain("maps.google.com/maps?")
    expect(CONTACT_MAP_EMBED_URL).toContain(`q=${lat},${lng}`)
    expect(CONTACT_MAP_EMBED_URL).toContain("output=embed")
  })
})
