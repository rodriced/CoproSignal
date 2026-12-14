---
paths:
  - "**/src/**"
---
# general — language and formats

- French only, no i18n library now (the PRD does not ask for one), but nothing that blocks one later.
- No UI text in a service, a job or the database: they carry error codes and enum values (`status: "in_progress"`), translated to French in components and adapters (e.g. `"in_progress"` → « En cours »).
- Dates are stored as `timestamptz` (UTC). Display goes through `src/lib/format.ts` (`Intl`, locale `fr-FR` and time zone `Europe/Paris` set in that one place); never a bare `toLocaleString()`.
- The day translations are needed: `next-intl` through an ADR; extracting texts from components is then mechanical.

Anchor: — (`src/lib/format.ts` arrives with the first story that displays a date)
