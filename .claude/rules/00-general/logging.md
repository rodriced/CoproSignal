---
paths:
  - "**/src/server/**"
  - "**/src/features/**"
---
# general — logging

- Logs go through `src/server/logger.ts`: a small `console` wrapper writing one JSON line (`level`, `event`, ids), no dependency; Vercel collects stdout.
- Never personal data or content in a log (description, photo, email, name, address): ids only.
- The PRD's "journalisation des actions sensibles" is a business audit table (its own story), not a log line.

Anchor: — (`src/server/logger.ts` arrives with the first story that logs)
