---
name: Shared route helpers in NeuroVerse API
description: getOrCreateUser and getStepsCompleted are exported from routes/dashboard.ts for use in assessments.ts
---

Two helpers are shared between route files in `artifacts/api-server/src/routes/`:

- `getOrCreateUser(clerkId: string)` — upserts a user row by Clerk ID, returns the user record
- `getStepsCompleted(assessmentId: number)` — queries all 5 result tables and returns completed step names

**Why:** Both the dashboard and assessments routes need these; moving them to a separate utils file would work too but dashboard.ts exports them cleanly.

**How to apply:** Import from `./dashboard` in assessments.ts:
```ts
import { getOrCreateUser, getStepsCompleted } from "./dashboard";
```
Do not duplicate the logic.
