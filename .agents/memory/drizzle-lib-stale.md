---
name: Drizzle lib stale type declarations
description: After lib/db schema changes, must rebuild lib declarations before leaf typechecks
---

When `lib/db/src/schema/` changes (new tables, columns, exports), the compiled declarations in `lib/db/dist/` go stale. Leaf artifacts like `api-server` import from the dist, so TypeScript sees the old shape.

**Why:** The monorepo uses composite libs with `tsc --build`. Leaf artifacts don't recompile libs automatically.

**How to apply:** After any `lib/*` package change:
1. Run `pnpm run typecheck:libs` first
2. Then run `pnpm --filter @workspace/<leaf> run typecheck`

Symptom of stale declarations: `Module '"@workspace/db"' has no exported member 'X'` errors even though X is clearly in the source.
