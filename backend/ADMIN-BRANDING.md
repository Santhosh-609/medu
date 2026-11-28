# Admin branding

The Medusa Admin is **not vendored** into this repository. All `@medusajs/*`
packages stay installed at their pinned versions so Medusa can be upgraded
without rebasing a forked dashboard. De-branding is done in two layers:

1. **Official extensions** (already present in `src/admin/`):
   - `src/admin/widgets/login-widget.tsx` — Scaper Choice login screen on the
     `login.before` zone.
   - `src/admin/widgets/admin-cleanup.tsx` — hides the documentation and
     changelog links.
   - `src/admin/i18n/json/en.json` — overrides English strings that mention
     Medusa with Scaper Choice wording; also hides the Regions/Tax and
     Currencies/Locale sections.
   - `src/admin/assets/scaper-choice-*.svg` — brand logos.

2. **Build-time patch** in `medusa-config.ts`:
   - `admin.vite` adds a small Vite plugin named
     `scaper-choice-admin-branding`.
   - It rewrites the generated admin HTML `<title>` to
     `Scaper Choice Admin`.
   - No upstream source file is copied or edited.

## Upgrade procedure

After bumping `@medusajs/*` versions:

1. Run `bun install` and `bun run build`.
2. Open `/app`, check the title, login screen, sidebar and settings pages.
3. If Medusa changed an injection zone, an i18n key, or the generated HTML,
   update only the files listed above and record the change here.
4. Do not copy dashboard source into the repo; that would turn every upgrade
   into a manual rebase.

## Adding a new patch

Prefer an official widget/i18n override. If the target is not reachable from an
extension, add a narrowly scoped transform to `adminBranding()` in
`medusa-config.ts` and list it here with the upstream version it was written
against.
