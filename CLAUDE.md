# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**Roche Imaging Intelligence Platform (IIP)** — an enterprise prototype for Roche's clinical imaging data lifecycle. Full-stack monorepo with a React+Vite frontend, Express 5 API, PostgreSQL database, and AI integrations (Gemini/MedGemma).

## Running Locally

Three processes are needed:

```bash
# 1. Temporal dev server (SQLite, ephemeral — resets on restart)
temporal server start-dev --port 7233 --ui-port 8233 --headless

# 2. Ingestion worker (bundles & connects to Temporal, writes to Postgres)
DATABASE_URL=postgresql://jagi@localhost:5432/gip_demo \
  pnpm --filter @workspace/workers run dev

# 3. API server (build first, then run)
PORT=3001 DATABASE_URL=postgresql://jagi@localhost:5432/gip_demo \
  pnpm --filter @workspace/api-server run build && \
  PORT=3001 DATABASE_URL=postgresql://jagi@localhost:5432/gip_demo \
  node --enable-source-maps artifacts/api-server/dist/index.mjs

# 4. Frontend dev server
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/roche-imaging run dev
```

Temporal UI is available at http://localhost:8233 when the dev server is running.

## Key Commands

```bash
# Typecheck all packages
pnpm run typecheck

# Build all packages (typecheck + build)
pnpm run build

# Run API server locally
pnpm --filter @workspace/api-server run dev

# Run frontend dev server
pnpm --filter @workspace/roche-imaging run dev

# Push DB schema changes (dev only)
pnpm --filter @workspace/db run push

# Regenerate API hooks and Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen
```

**Package manager**: pnpm only (yarn/npm are blocked by preinstall hook). **Node**: 24.

## Architecture

```
artifacts/
  api-server/        — Express 5 API (@workspace/api-server)
  roche-imaging/     — React + Vite frontend (@workspace/roche-imaging)
  mockup-sandbox/    — Isolated mockup experiments
lib/
  db/                — PostgreSQL + Drizzle ORM schema (@workspace/db)
  api-spec/          — OpenAPI YAML + Orval codegen config (@workspace/api-spec)
  api-client-react/  — Generated React Query hooks + custom hooks (@workspace/api-client-react)
  api-zod/           — Generated Zod validators from OpenAPI (@workspace/api-zod)
  integrations-gemini-ai/  — Google Gemini AI client (@workspace/integrations-gemini-ai)
  integrations/      — Other third-party integrations
```

### Data Flow

1. **OpenAPI spec** (`lib/api-spec/openapi.yaml`) is the source of truth for the API contract.
2. **Orval** generates typed React Query hooks into `lib/api-client-react/src/generated/` and Zod validators into `lib/api-zod/src/generated/`. Run codegen after changing the spec.
3. **Custom hooks** for endpoints not in the spec live in `lib/api-client-react/src/custom-hooks.ts`.
4. **Frontend** (`artifacts/roche-imaging/src/`) consumes `@workspace/api-client-react` for all API calls. Uses a persistent sidebar layout for 11+ pages.
5. **Backend** (`artifacts/api-server/src/`) registers all routes under `/api` via `src/routes/index.ts`. Each domain has its own route file.

### Backend Route Files

`artifacts/api-server/src/routes/` — one file per domain:
`health`, `dashboard`, `studies`, `vendors`, `ingestion`, `datasets`, `ai-models`, `assistant`, `audit`, `streaming`, `catalog`, `observability`, `control-tower`, `agentic`, `quality-checks`, `medgemma`

### MedGemma / AI Image Analysis

`artifacts/api-server/src/routes/medgemma.ts` — SSE streaming endpoint (`POST /api/medgemma/analyze`) that calls Gemini 2.5 Flash with medical image data. Accepts either an uploaded image (`imageBase64` + `imageMimeType`) or a URL (allowlisted to Wikimedia domains only). The proxy-image route (`GET /api/medgemma/proxy-image`) validates resolved hostname after redirects to prevent SSRF.

### Database

Drizzle ORM schema in `lib/db/src/schema/`. Key tables: `studiesTable`, `imagingDatasetsTable`, `ingestionJobsTable`, `fairAssessmentsTable`, `aiModelsTable` (with `stage` and `performanceMetrics` JSONB), `aiModelRunsTable`, `auditEventsTable`, `qualityExceptionsTable`, `platformUsersTable`.

AI model `stage` values: `data-prep | annotation | training | validation | approval | deployment | monitoring`

Seed data: `artifacts/api-server/src/seed.ts`

### Environment Variables

- `PORT` — API server port
- `DATABASE_URL` — PostgreSQL connection string
- `GEMINI_API_KEY` (or similar) — required for MedGemma/Gemini AI routes

### Brand Constants

- Roche deep blue: `#003DA5`
- Roche red: `#C60C30`
- All pages include a footer disclaimer ("not for clinical use")
- Research Assistant and MedGemma pages include "PROTOTYPE ONLY" disclaimers

## TypeScript Setup

All packages extend `tsconfig.base.json` at the root. Uses `"moduleResolution": "bundler"` and `"module": "esnext"`. The workspace uses `"customConditions": ["workspace"]` for package exports. Backend bundles to CJS via esbuild (`artifacts/api-server/build.mjs`). Frontend uses Vite + `@tailwindcss/vite`.
