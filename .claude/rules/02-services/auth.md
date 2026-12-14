---
paths:
  - "**/src/server/auth/**"
---
# services — authentication and the actor

- Authentication is Better Auth (ADR 003); authorization is CASL (ADR 004). The actor carries the user, the agency and the roles.
- One entry point: `requireActor()` in `src/server/auth/actor.ts` (created by s01), memoized per request with `React.cache`; with no session it redirects to sign-in.
- Pages, Server Actions, route handlers and MCP tools all get the actor from `requireActor()`; none reads the session or a cookie itself, and no service receives a request or a cookie.

Anchor: — (`src/server/auth/actor.ts` arrives with s01)
