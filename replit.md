# NeuroVerse

A full-stack brain health monitoring app for individuals genetically at risk for neurological disorders. Users complete 5 interactive assessments, receive AI-scored reports, and can export or share results with physicians.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/neuroverse run dev` — run the frontend (proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5, Clerk auth (`@clerk/express`)
- DB: PostgreSQL + Drizzle ORM
- Frontend: React + Vite, Tailwind v4, wouter, TanStack Query
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/openapi.yaml`)
- Charts: Recharts (radar + bar on report page)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — DB schema (users, assessments, voice/mobility/reaction/memory/genetic results, reports)
- `lib/api-spec/openapi.yaml` — source-of-truth API contract
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks (do not edit)
- `artifacts/api-server/src/routes/` — Express route handlers (users, assessments, dashboard)
- `artifacts/api-server/src/middlewares/` — Clerk proxy + requireAuth
- `artifacts/neuroverse/src/pages/` — React pages (landing, dashboard, profile, assessment/*)
- `artifacts/neuroverse/src/components/` — shared UI components

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed hooks on the client + Zod schemas on the server
- Booleans in genetic_factors stored as text `"true"/"false"` (Drizzle ORM pattern for this schema)
- `getOrCreateUser()` and `getStepsCompleted()` are shared helpers exported from `routes/dashboard.ts`
- `parseId()` helper in assessments.ts handles `string | string[]` Express 5 params type
- After any `lib/*` schema change, must run `pnpm run typecheck:libs` before leaf artifact typechecks

## Product

- **Landing page** — marketing hero with feature highlights; CTA routes to Clerk sign-in
- **Dashboard** — summary stats (total/completed assessments, avg score, risk trend), recent assessments list, start new assessment
- **Assessment flow** — 5 modules: Voice & Speech (read passage + sliders), Mobility/Gait (self-report sliders), Reaction Time (click target game, 3 rounds), Memory Recall (sequence memory game, 3 rounds), Genetic Risk Factors (family history questionnaire)
- **Report page** — overall score, risk level, radar chart, bar chart, domain breakdown, recommendations, medical disclaimer; CSV + PDF export
- **Profile page** — Clerk user management

## User preferences

_None recorded yet._

## Gotchas

- After lib schema changes: run `pnpm run typecheck:libs` first, then leaf typechecks
- Clerk dev key warning in browser is expected in development — use production keys when deploying
- API routes must handle `req.params.id` as `string | string[]` (Express 5 change)
- Do not `pnpm add --no-frozen-lockfile`; use `pnpm add` which respects catalog pins

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See `.local/skills/clerk-auth/` for Clerk proxy and whitelabel setup details
