// Minimal type surface for the `next` package, used only by migrated files that
// still declare a `Metadata` export. Runtime metadata is applied by the router.
export type Metadata = {
  title?: string
  description?: string
  metadataBase?: URL
  robots?: Record<string, unknown>
  openGraph?: Record<string, unknown>
  alternates?: Record<string, unknown>
  [key: string]: unknown
}
