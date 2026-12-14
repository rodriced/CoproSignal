---
paths:
  - "**/src/server/integrations/**"
---
# services — external integrations (email, address API)

- One integration per folder, `src/server/integrations/<name>/`: an interface, a factory `createX(serverEnv())`, and a fake implementation for tests — modeled on `FileStorage` (`src/server/storage/`).
- The service receives the integration as a parameter; only the integration's implementation calls `fetch` or an SDK.
- Email subject and body are produced by a template in `src/server/integrations/email/templates/`, never in the service.

Anchor: — (model: src/server/storage/file-storage.ts)
