# Migrated App Router pages

Every file here is the Vite/React-Router equivalent of a page under
`src/app/[countryCode]`. The UI markup is copied verbatim from the original so
styling, responsiveness and behaviour stay identical. Only the data-loading
wrapper changes: async Server Components become client components that call the
**same** `@lib/data/*` functions through `useAsyncData`.

## Rules

1. Copy the original JSX exactly. Do not restyle, simplify or omit sections.
2. Keep all imports of `@modules/*`, `@components/*`, `@lib/*` unchanged.
3. Replace `export const metadata` with `usePageMeta({ title, description })`.
4. Replace `params: Promise<{ countryCode: string }>` with
   `const { countryCode } = useParams<{ countryCode: string }>()` from
   `next/navigation` (aliased to the router shim).
5. Replace `searchParams: Promise<...>` with `useSearchParams()` from
   `next/navigation`.
6. Wrap the original async body in a `load...` function returning the values
   used by the JSX, and call it via:

   ```tsx
   const { data, loading } = useAsyncData(() => loadPage(countryCode), [countryCode])
   if (loading || !data) return <div className="content-container py-20" />
   ```

7. `notFound()` from `next/navigation` is supported and renders the 404 page.
8. `redirect()`, `useRouter()`, `usePathname()`, `Link`, `Image` are all
   provided by the shims under `src/vite-shims` — keep using the original
   import paths.
9. Default-export the page component as a named function.

## Example

See `home.tsx` for the canonical conversion of `src/app/[countryCode]/(main)/page.tsx`.
