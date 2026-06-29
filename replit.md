# EduFlow LMS

A full-stack Learning Management System where students browse, purchase, and learn courses; instructors create and manage courses; and admins oversee users, courses, coupons, and analytics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/eduflow run dev` — run the frontend (port 21570, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite, shadcn/ui, Recharts, wouter, TanStack Query
- API: Express 5 (port 8080, base `/api`)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — all 12 DB schema files (users, courses, sections, lessons, enrollments, reviews, orders, certificates, quizzes, coupons, wishlist, categories)
- `lib/api-spec/openapi.yaml` — OpenAPI source of truth
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks + Zod schemas
- `artifacts/api-server/src/routes/` — all Express route handlers
- `artifacts/eduflow/src/` — React frontend

## Architecture decisions

- **Contract-first API**: OpenAPI spec in `lib/api-spec` drives code generation; never write hooks or Zod schemas by hand.
- **Role switcher (no real auth)**: A `UserContext` in the frontend lets you switch between student (userId=1), instructor (userId=2), and admin roles without login — suitable for demo/dev.
- **Shared proxy routing**: All traffic goes through the Replit proxy at port 80; `/api` routes to the Express server, `/` routes to Vite.
- **Drizzle ORM**: Schema files live in `lib/db`; run `pnpm --filter @workspace/db run push` to sync schema changes to Postgres.

## Product

- **Students**: Browse course catalog, view course details, purchase courses (with coupon support), track learning progress, watch lessons, take quizzes, earn certificates, manage wishlist.
- **Instructors**: Create/edit courses with sections and lessons, view student enrollment data, track revenue analytics with monthly charts.
- **Admins**: Manage all users, courses, coupons; view platform-wide analytics (revenue, user growth, enrollments).

## Seed data

- Users: student@example.com (userId=1), instructor@example.com (userId=2), admin@example.com (userId=3)
- 8 courses across 6 categories, with sections, lessons, enrollments, reviews, orders, coupons, and a certificate for userId=1

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`.
- Always run `pnpm --filter @workspace/db run push` after changing schema files.
- Do not use `console.log` in server code — use `req.log` in route handlers and the `logger` singleton elsewhere.
- The `dashboard.ts` route does manual joins (no `db.query.*` drizzle relational API) — keep it that way since it uses `sql<number>` aggregations.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
