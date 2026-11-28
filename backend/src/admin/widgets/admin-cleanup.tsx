import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { useEffect } from "react"

const STYLE_ID = "scaper-admin-clean-styles"
const BODY_CLASS = "scaper-admin-clean"

const CLEANUP_CSS = `
body.scaper-admin-clean a[href="https://docs.medusajs.com"],
body.scaper-admin-clean a[href="https://medusajs.com/changelog/"],
body.scaper-admin-clean a[href="/settings/regions"],
body.scaper-admin-clean a[href="/settings/tax-regions"],
body.scaper-admin-clean a[href="/settings/tax"] {
  display: none !important;
}

/*
 * Currencies and Locales on /app/settings/store:
 * In Medusa 2.23.0 these sections are plain Container components with only
 * utility classes and no stable data-* attribute, id, or dedicated href on
 * the section root. Hiding them with a structural/hash-like class selector
 * would be brittle, so we leave them visible and rely on the empty
 * store.currencies / store.locales i18n labels as text-level reinforcement.
 */
`

const AdminCleanup = () => {
  useEffect(() => {
    document.body.classList.add(BODY_CLASS)

    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement("style")
      style.id = STYLE_ID
      style.textContent = CLEANUP_CSS
      document.head.appendChild(style)
    }
  }, [])

  return null
}

export const config = defineWidgetConfig({
  zone: "topbar",
})

export default AdminCleanup
