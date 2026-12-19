---
paths:
  - "**/src/server/integrations/**/*.test.ts"
---
# tests — external integrations

- The implementation's mapping, with `fetch` replaced (`vi.stubGlobal`), never the real provider.
- Email template content (C06, template side).
- The fake's behavior, since service tests depend on it.
- Not tested here: retry and non-blocking behavior → `services.md` / jobs; the real SMS delay → human test (`strategie.md`).

Example: none yet (address API lands with s09); follow the `FileStorage` model — interface `src/server/storage/file-storage.ts`, implementation `src/server/storage/local-disk-storage.ts`.

Anchor: —
