---
validated: yes
track: chore
---
# Plan — Chore dark-theme-system

Branch: `chore/dark-theme-system`

## Goal
Make the already declared dark theme follow the operating system setting. No toggle, no stored preference, no JavaScript, no new dependency.

## Done when
- With the system set to dark, every page renders with the dark tokens; with it set to light, the light ones. Switching the system setting on an open page changes the theme without a reload.
- The `dark:` variants of `src/components/ui/button.tsx` follow the same signal as the tokens (one source, never a light page with dark buttons).
- Native controls (scrollbars, form fields) follow too (`color-scheme: light dark`).
- No `.dark` selector left in `src/app/globals.css`; token values unchanged, in light and in dark.
- `docs/captures/`: the 8 dark images retaken with the browser's dark setting only, the class never forced; the 8 light images unchanged in appearance.

## Files
- `src/app/globals.css` — the only code file: the `dark` variant follows `prefers-color-scheme`, dark tokens move from `.dark` to `:root` inside `@media (prefers-color-scheme: dark)`, `color-scheme: light dark` on `:root`
- `docs/captures/**/*.png` — retaken
- `docs/plans/dark-theme-system.md`

`src/components/ui/button.tsx` and `src/app/layout.tsx` are not touched.

## Escalation check
Product code that changes behavior: presentation only — users whose system is dark will see the dark theme for the first time · schema migration: no · authorization: no · API contract: no · business rule: no · runtime dependency: no.

## Sandbox
`.env.test` / local `coprosignal_test`, port 3900. No `.env.local` read, created or copied. The two fictitious notes used by the captures are already in the test database.

## Verification
- `pnpm lint`, `pnpm typecheck`, `pnpm build` (the CSS only compiles there).
- UI check with the project's Playwright (chromium) on the built app: 4 screens (`/notes`, `/notes/new`, detail, edit) × desktop and mobile × light and dark, through `colorScheme` only; one switch light → dark on an open page. Look for what is broken; nothing is measured.
- `pnpm test` runs through the commit hook. No new test: a CSS rule, covered by the UI check. No end-to-end run: no route or behavior it covers changes.

## Out of scope
- A theme button or a saved preference (needs a design decision; `/ztp-design-system` has not run yet).
- The manifest and browser bar color, still white in dark.
- The missing back/cancel link on the note forms, and the long title clipped in its field.

## Tasks (ordered)
1. [x] Switch the variant, the tokens and `color-scheme` in `src/app/globals.css`
2. [x] Lint, typecheck, build
3. [x] UI check and captures
4. [x] Verification record
