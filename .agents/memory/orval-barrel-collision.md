---
name: Orval barrel collision fix
description: Orval regenerates lib/api-zod/src/index.ts with export * from both generated/api (Zod schemas) and generated/types (TS types), causing TS2308 when a request body type name appears in both.
---

## The rule

After every `pnpm --filter @workspace/api-spec run codegen`, Orval overwrites `lib/api-zod/src/index.ts` with:

```ts
export * from "./generated/api";
export * from './generated/types';
```

When a request body schema exists (e.g. `CreateAssessmentBody`), BOTH files export it — `api.ts` as a Zod schema const, `types/` as a TypeScript type — causing TS2308 ambiguity.

**Fix:** The `codegen` script in `lib/api-spec/package.json` immediately patches the barrel after orval runs, dropping the `types` re-export entirely (nothing in the codebase imports from `@workspace/api-zod` directly):

```json
"codegen": "orval --config ./orval.config.ts && node -e \"require('fs').writeFileSync('../api-zod/src/index.ts','export * from \\\"./generated/api\\\";\\n')\" && pnpm -w run typecheck:libs"
```

**Why:** `export type *` does NOT resolve TS2308 when both sources export the same name — TypeScript still flags the ambiguity. Dropping the types re-export is safe because `@workspace/api-zod` is only consumed by the server's Zod validation and only via `./generated/api`.

**How to apply:** Any time you add a new requestBody schema to `openapi.yaml` and rerun codegen, the barrel collision can recur. The codegen script patch above handles it automatically — do not remove that `node -e` step.
