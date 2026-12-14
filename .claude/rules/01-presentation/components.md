---
paths:
  - "**/src/components/**"
  - "**/src/features/**/components/**"
---
# presentation — React components

- `"use client"` only on the interactive leaf (a button, a form), never on a page or a layout.
- A client component imports no service and nothing from `@/server/*`: it receives serializable data as props and calls Server Actions.
- A component displays an `ActionResult`: `ok: false` shows `error` (already a French sentence) and each `fieldErrors` entry next to its field; `ok: true` uses `data` or lets the action's `redirect` happen.

Anchor: — (no feature component yet)
