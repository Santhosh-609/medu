# Frontend dependency update plan — 2026-12-31

- **Scope:** `frontend/package.json` only (the file attached to the request). Backend dependencies are out of scope; the Razorpay SDK pin from the audit cleanup plan is handled with the backend.
- **Status:** **Executed 2026-12-31 (frontend scope).** Steps 6.1–6.3 and the optional held-range refresh were applied; see §9 for the execution log and test evidence. Versions below were read from the npm registry on 2026-12-31 and cross-checked against the installed `node_modules`.
- **Package manager:** Bun `1.4.4` (root `package.json` `"packageManager"`), Bun workspaces, single `bun.lock`. Never run npm/yarn and never create a second lockfile.
- **Ordering:** The owner asked that dependency changes come **last**. Execute the file/folder cleanup in [`AUDIT-2026-12-30.md`](./AUDIT-2026-12-30.md) first (that phase makes **no** `package.json`/`bun.lock` changes), then start this dependency pass only on the owner's signal.

---

## 1. Decisions locked in

1. Update to current registry versions **except** the held toolchain/style items below.
2. **Hold Tailwind CSS on v3** (`tailwindcss@3.4.19`, `tailwindcss-radix@2.x`, `tailwindcss-animate@1.0.7`). The Tailwind v4 migration is a separate task (see §4).
3. **Hold the Vite+ toolchain** (`vite` / `vite-plus` catalog at `1.4.0`, `@vitejs/plugin-react` on the `5.x` line). The v6 plugin requires Vite 8 and the Voidzero core jump; separate task (see §5).
4. The two dead packages are **removed**, not updated: `@radix-ui/react-slider` and `@types/react-instantsearch-dom` (both verified zero imports; the v6 types package is unused because the app runs react-instantsearch v7/v8).
5. Major upgrades **are** taken for: `lucide-react` (1.x), `typescript` (7.x, with a 6.x fallback), `tailwind-merge` (3.x), and the paired InstantSearch majors (`instantsearch.js` 5 + `react-instantsearch` 8).
6. `react` and `react-dom` stay **exact-pinned** (the repo currently pins `19.0.5` without a caret); use `bun add --exact`.

---

## 2. Version table

"Declared" is the range in `frontend/package.json`; "Installed" is what is in `node_modules` today; "Latest" is the registry `latest` tag on 2026-12-31.

### Dependencies

| Package | Declared | Installed | Latest | Action in this pass |
| --- | --- | --- | --- | --- |
| `@headlessui/react` | `^2.2.0` | `2.2.10` | `2.2.10` | Refresh range to `^2.2.10` |
| `@radix-ui/react-accordion` | `^1.2.3` | — | `1.3.8` | Update to `^1.3.8` |
| `@radix-ui/react-slider` | `^1.4.7` | — | `1.7.3` | **Remove (unused)** |
| `class-variance-authority` | `^0.7.1` | — | `0.7.1` | No change |
| `clsx` | `^2.1.1` | — | `2.1.1` | No change |
| `instantsearch.js` | `4.113.0` (exact) | `4.113.0` | `5.0.1` | **Major, paired with react-instantsearch**; keep exact pin style |
| `lodash` | `^4.17.21` | — | `4.18.1` | Update to `^4.18.1` |
| `lucide-react` | `^0.468.0` | `0.468.0` | `1.97.0` | **Major**; fix any renamed icon in `src/components/icons/index.ts` |
| `react` | `19.0.5` (exact) | — | `19.3.1` | `--exact 19.3.1` |
| `react-country-flag` | `^3.1.0` | — | `3.1.0` | No change |
| `react-dom` | `19.0.5` (exact) | — | `19.3.1` | `--exact 19.3.1` (must match react) |
| `react-instantsearch` | `^7.46.0` | `7.55.1` | `8.0.1` | **Major, paired with instantsearch.js** |
| `react-router-dom` | `^7.18.5` | `7.18.5` | `7.18.8` | Update to `^7.18.8` |
| `sonner` | `^2.0.8` | `2.0.8` | `2.0.8` | No change |
| `tailwind-merge` | `^2.6.0` | — | `3.7.3` | **Major**; only used in `src/lib/cn.ts` |
| `tailwindcss-radix` | `^2.8.0` | — | `4.0.2` | **Hold at 2.x** with the Tailwind hold (v4 plugin is for the Tailwind 4 migration) |

### devDependencies

| Package | Declared | Installed | Latest | Action in this pass |
| --- | --- | --- | --- | --- |
| `@types/lodash` | `^4.14.195` | — | `4.17.28` | Update to `^4.17.28` |
| `@types/node` | `^22.20.5` | — | `26.6.12` | Update to `^26.6.12` (types only; runtime stays Node 22/24). Conservative alternative: `22.20.8` to match the Node 22 engine |
| `@types/react` | `^19.3.3` | — | `19.3.4` | Update to `^19.3.4` |
| `@types/react-dom` | `^19.3.0` | — | `19.3.0` | No change |
| `@types/react-instantsearch-dom` | `^6.12.3` | — | `6.12.9` | **Remove (dead v6 types)** |
| `@vitejs/plugin-react` | `^5.1.1` | `5.2.0` | `6.4.0` | **Hold at 5.x** (`5.2.0` is the latest compatible; v6 needs Vite 8 — see §5) |
| `autoprefixer` | `^10.4.2` | — | `10.7.1` | Update to `^10.7.1` |
| `postcss` | `^8.4.8` | — | `8.5.35` | Update to `^8.5.35` |
| `tailwindcss` | `^3.0.23` | `3.4.19` | `4.3.5` | **Hold at 3.4.19**; optionally refresh the range to `^3.4.19` |
| `tailwindcss-animate` | `^1.0.7` | — | `1.0.7` | No change (used by the compiled `tailwind.preset.js`) |
| `typescript` | `^6.0.3` | `6.0.3` | `7.1.2` | **Major** to `^7.1.2`; fall back to latest `6.x` if `vp check` fails |
| `vite` | `catalog:` | catalog `1.4.0` | core `8.4.5000` | **Hold** — root catalog, see §5 |
| `vite-plus` | `catalog:` | `1.4.0` | `1.12.0` | **Hold** — root catalog, see §5 |

---

## 3. Why the major bumps are considered safe here

- **`tailwind-merge` 2 → 3:** one call site, `src/lib/cn.ts` (`twMerge(clsx(inputs))`). The class groups used are standard Tailwind utilities; verify the build and a few styled pages.
- **`lucide-react` 0.468 → 1.x:** the app does not import icons directly from `lucide-react` in features. Everything goes through the curated barrel `src/components/icons/index.ts` (~25 named exports with aliases). A removed/renamed icon fails typecheck/build immediately and is fixed in that one file.
- **`typescript` 6 → 7:** the frontend type-checks through `vp check`; the backend keeps its own TypeScript 6 devDependency, so the workspace can hold both versions. If TS 7 introduces new errors that are not quick fixes, pin the frontend back to the latest `6.x`.
- **`@types/node` 22 → 26:** types-only; it does not change the Node runtime (root `engines.node >=22.23.4`). If newer typings flag config files, use `22.20.8` instead.
- **InstantSearch 7/4 → 8/5:** the search UI uses a small, stable hook surface — `InstantSearch`, `Configure`, `useHits`, `useSearchBox`, `useInstantSearch` (`src/modules/layout/components/search/index.tsx`), `useInstantSearch` in `src/lib/hooks/use-search-settled.tsx`, and the `SearchClient` / `Hit` types from `instantsearch.js` (`search/index.tsx`, `search/hit.tsx`). The custom Medusa search client in `src/lib/search-client.ts` only implements the `SearchClient` interface, so no Algolia account/SDK rewrite is expected. Peer note: v8/v5 declare `algoliasearch >=4 <6` as a peer; `algoliasearch` is not a direct dependency today (it resolves transitively). After install, if the peer is missing for typecheck/build, add `algoliasearch` explicitly at the version the resolver expects.

---

## 4. Tailwind v4 is a separate migration — do not fold it in

The current styling build is Tailwind v3-shaped:

- `src/styles/globals.css:1-3` uses `@import "tailwindcss/base"; @import "tailwindcss/components"; @import "tailwindcss/utilities";` (v4 uses a single `@import "tailwindcss";`).
- `postcss.config.js` registers `tailwindcss: {}` + `autoprefixer` (v4 requires `@tailwindcss/postcss`).
- `tailwind.config.js` is CommonJS, loads `./tailwind.preset`, scans `./src/...`, and registers `tailwindcss-radix`.
- `tailwind.preset.js` is a large **compiled** preset that references `tailwindcss-animate` (around line 949).

A v4 move therefore needs: CSS entry rewrite, PostCSS plugin swap, config/preset compatibility check, `tailwindcss-radix@4`, and a full visual QA of every page. It is a styling migration, not a dependency bump. Keep `tailwindcss@3.4.19`, `tailwindcss-radix@2.x`, and `tailwindcss-animate@1.0.7` for this pass.

---

## 5. Vite+ / `vp` toolchain is held

`frontend/package.json` resolves the runner through the root workspace catalog:

```jsonc
// root package.json
"catalog": {
  "vite": "npm:@voidzero-dev/vite-plus-core@1.4.0",
  "vite-plus": "1.4.0"
}
// frontend/package.json
"vite": "catalog:",
"vite-plus": "catalog:"
```

- `@vitejs/plugin-react@6.4.0` declares peer `vite: ^8.0.0` (and optional Rolldown/Babel peers). The current Voidzero core is `1.4.0`, so plugin-react 6 is incompatible with the held catalog.
- The catalog jump (`vite-plus 1.4.0 → 1.12.0`, core `1.4.0 → 8.4.5000`) changes the build/check/test runner itself. Doing that inside a dependency update makes failures unattributable.
- Latest compatible plugin-react is `5.2.0`, already installed and allowed by `^5.1.1`.

Revisit as a dedicated task: update the root catalog and plugin-react together, then run `vp check`, `vp test`, `vp build`, and the checkout/search smoke test with rollback ready.

---

## 6. Exact execution steps (when approved)

Run from `frontend/` unless noted. Bun updates the root `bun.lock` automatically.

### 6.1 Remove dead packages

```bash
bun remove @radix-ui/react-slider @types/react-instantsearch-dom
```

### 6.2 Update dependencies (exact pins for React and the search core)

```bash
bun add --exact react@19.3.1 react-dom@19.3.1 instantsearch.js@5.0.1
bun add @headlessui/react@2.2.10 @radix-ui/react-accordion@1.3.8 \
  lodash@4.18.1 lucide-react@1.97.0 react-router-dom@7.18.8 \
  tailwind-merge@3.7.3 react-instantsearch@8.0.1
```

### 6.3 Update devDependencies

```bash
bun add -d @types/lodash@4.17.28 @types/node@26.6.12 @types/react@19.3.4 \
  autoprefixer@10.7.1 postcss@8.5.35 typescript@7.1.2
```

Optional manifest refresh for held tools (no functional jump): set
`tailwindcss` range to `^3.4.19` and `@vitejs/plugin-react` to `^5.2.0`.
Do **not** change `vite` / `vite-plus` (`catalog:`) or the `packageManager` field.

### 6.4 If a major breaks

- TypeScript 7 errors that are not quick fixes:
  `bun add -d typescript@~6` (latest 6.x) and note it here.
- InstantSearch v8 peer/type error for `algoliasearch`: add the peer explicitly at the
  major the resolver requests (`>=4 <6`), then re-run checks.
- Lucide missing icon: map the old export name to its new name in
  `src/components/icons/index.ts` only.

---

## 7. Verification after the update

From the repository root after `bun install`:

```bash
cd frontend
bun run check     # vp check: format, lint, type-check
bun run test      # vp test (Vitest)
bun run build     # vp build (Rolldown production build)
```

Manual smoke test of the surfaces touched by these majors:

1. Search drawer opens, debounces, shows hits and empty state (InstantSearch 8 / 5).
2. Every page renders icons (Lucide 1 barrel) and class merging works (`cn`, tailwind-merge 3).
3. Product PDP, cart stepper, checkout review, Razorpay modal, order confirmation.
4. Login / account / addresses (React Router 7.18).
5. Toasts (Sonner) and accordion/headless UI behavior.

Rollback if the group cannot be fixed quickly:

```bash
git checkout frontend/package.json bun.lock
bun install
```

---

## 8. Out of scope for this document

- Backend `package.json` updates (Medusa packages stay pinned to `2.23.0`; the Razorpay SDK exact-pin is tracked in the audit cleanup plan).
- The Tailwind v4 migration (§4).
- The Vite+ catalog / `vp` runner upgrade (§5).
- The file/folder cleanup itself — see [`AUDIT-2026-12-30.md`](./AUDIT-2026-12-30.md), section **Cleanup & removal plan**.

---

## 9. Execution log — 2026-12-31

### Tasks run

1. **6.1 Remove dead packages — done.**
   `bun remove @radix-ui/react-slider @types/react-instantsearch-dom` (1 package removed;
   the v6 types package was already absent from the manifest after the earlier cleanup).
2. **6.2 Runtime dependencies — done.** Installed exact `react@19.3.1`,
   `react-dom@19.3.1`, `instantsearch.js@5.0.1`; and
   `@headlessui/react@2.2.10`, `@radix-ui/react-accordion@1.3.8`, `lodash@4.18.1`,
   `lucide-react@1.97.0`, `react-router-dom@7.18.8`, `tailwind-merge@3.7.3`,
   `react-instantsearch@8.0.1`.
3. **6.3 devDependencies — done.** Installed `@types/lodash@4.17.28`,
   `@types/node@26.6.12`, `@types/react@19.3.4`, `autoprefixer@10.7.1`,
   `postcss@8.5.35`, `typescript@7.1.2`.
4. **Optional manifest refresh — done:** `@vitejs/plugin-react` range → `^5.2.0`
   (installed `5.2.0`), `tailwindcss` range → `^3.4.19` (installed `3.4.19`).
   `vite` / `vite-plus` catalog entries and `packageManager` were not touched.

Bun wrote the added versions as exact ranges (no `^`) in `frontend/package.json`; this
matches the repo's existing exact pin style for React and the search core. Only
`frontend/package.json` and the root `bun.lock` changed for dependencies.

### Code fix required by a major

- **InstantSearch 8:** `src/modules/layout/components/search/index.tsx` passed
  `future={{ preserveSharedStateOnUnmount: true }}`. The `future` prop and that flag no
  longer exist in `react-instantsearch@8` (the behavior graduated to default); TypeScript
  reported `Type 'true' is not assignable to type 'never'` on that prop. **Fix:** removed
  the `future` prop. No other search code changed; the `InstantSearch`, `Configure`,
  `useHits`, `useSearchBox`, `useInstantSearch` APIs and the `SearchClient`/`Hit` type
  imports remain valid.
- **Lucide 1:** no icon renames broke the curated barrel — `tsc` passed without touching
  `src/components/icons/index.ts`.
- **`algoliasearch` peer:** not hoisted to top-level `node_modules`, but the app uses its
  own Medusa search client and type-only imports, so no install was needed; type-check and
  build both pass.

### Test evidence

| Gate | Command | Result |
| --- | --- | --- |
| Type-check (TypeScript 7.1.2) | `bunx tsc -p tsconfig.json --noEmit` | First run: 1 error (obsolete `future` prop); after the fix: **exit 0** |
| Frontend unit tests | `bun run test` (`CI=true`) | **3 files, 18/18 passed** |
| Frontend production build | `bun run build` | **Built successfully (~5 s), exit 0** |
| Frontend lint | `bun run lint` (`vp lint`) | **Exit 0**; only pre-existing warnings (`use-medusa-error-not-generic-error`, floating promises, etc.), none from upgraded packages |
| Backend regression (shared `bun.lock`) | `cd ../backend && bun run test:unit` | **3 suites, 99/99 passed** |

Not run: the browser-only manual smoke list in §7 (search drawer interaction, Razorpay
modal, visual icon/spacing QA) — no browser tool was available in this session. The
automated gates cover types, bundling and unit logic, not runtime rendering.

### Still open

- **Backend dependency items from audit plan §F** (`bun remove zod yalc`, pin `razorpay`
  exact) are intentionally **not** in this frontend-scoped document and were not run.
- **Tailwind v4 migration (§4)** and **Vite+ catalog/plugin-react 6 upgrade (§5)** remain
  separate tasks.
- `bun run check` still exits 1 on the pre-existing 231-file formatting condition
  (CRLF/oxfmt) documented in `RAZORPAY.md` T4.8; this is unrelated to the dependency
  upgrade and was not reformatted in this pass.
