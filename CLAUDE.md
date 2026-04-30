# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**Roche Imaging Intelligence Platform (IIP)** — an enterprise prototype for Roche's clinical imaging data lifecycle. Full-stack monorepo with a React+Vite frontend, Express 5 API, PostgreSQL database, Temporal durable workflows, and AI integrations (Gemini/MedGemma via Vertex AI).

## Running Locally

Five processes are needed. Run each as a single line in a separate terminal tab.

```bash
# 1. Temporal dev server (persists to SQLite file — survives restarts)
temporal server start-dev --port 7233 --ui-port 8233 --db-filename /tmp/temporal-gip.db

# 2. Register Temporal search attributes (one-time only, after a fresh Temporal DB)
temporal operator search-attribute create --namespace default --name StudyId --type Keyword && temporal operator search-attribute create --namespace default --name BatchId --type Keyword && temporal operator search-attribute create --namespace default --name TriggeredBy --type Keyword

# 3. Worker (handles both ingestion and annotation task queues)
cd ~/Documents/GitHub/gip-demo && DATABASE_URL=postgresql://jagi@localhost:5432/gip_demo pnpm --filter @workspace/workers run dev

# 4. API server (build first if code changed, then run)
pnpm --filter @workspace/api-server run build
export PORT=3001 DATABASE_URL=postgresql://jagi@localhost:5432/gip_demo GOOGLE_CLOUD_PROJECT=YOUR_GCP_PROJECT_ID GOOGLE_CLOUD_LOCATION=us-central1 VERTEX_ENDPOINT_ID=YOUR_ENDPOINT_ID VERTEX_ENDPOINT_DOMAIN=YOUR_ENDPOINT_DOMAIN
node --enable-source-maps artifacts/api-server/dist/index.mjs

# 5. Frontend dev server
cd ~/Documents/GitHub/gip-demo && PORT=5173 BASE_PATH=/ pnpm --filter @workspace/roche-imaging run dev
```

URLs: App → http://localhost:5173 · Temporal UI → http://localhost:8233 · API → http://localhost:3001

## Key Commands

```bash
# Typecheck all packages
pnpm run typecheck

# Build all packages
pnpm run build

# Build API server only
pnpm --filter @workspace/api-server run build

# Push DB schema changes (dev only)
pnpm --filter @workspace/db run push

# Rebuild api-client-react TypeScript declarations (needed after editing custom-hooks.ts)
cd lib/api-client-react && npx tsc -p tsconfig.json

# Regenerate API hooks and Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen
```

**Package manager**: pnpm only (yarn/npm are blocked by preinstall hook). **Node**: 24.

## Architecture

```
artifacts/
  api-server/        — Express 5 API (@workspace/api-server)
  roche-imaging/     — React + Vite frontend (@workspace/roche-imaging)
lib/
  db/                — PostgreSQL + Drizzle ORM schema (@workspace/db)
  api-spec/          — OpenAPI YAML + Orval codegen config (@workspace/api-spec)
  api-client-react/  — Generated React Query hooks + custom hooks (@workspace/api-client-react)
  api-zod/           — Generated Zod validators from OpenAPI (@workspace/api-zod)
  integrations-gemini-ai/  — Google Gemini / Vertex AI client (@workspace/integrations-gemini-ai)
  workers/           — Temporal worker process (@workspace/workers)
```

### Data Flow

1. **OpenAPI spec** (`lib/api-spec/openapi.yaml`) is the source of truth for the API contract.
2. **Orval** generates typed React Query hooks into `lib/api-client-react/src/generated/` and Zod validators into `lib/api-zod/src/generated/`. Run codegen after changing the spec.
3. **Custom hooks** for endpoints not in the spec live in `lib/api-client-react/src/custom-hooks.ts`. After editing, rebuild declarations with `npx tsc -p tsconfig.json` inside `lib/api-client-react/`.
4. **Frontend** (`artifacts/roche-imaging/src/`) consumes `@workspace/api-client-react` for all API calls. Uses a persistent sidebar layout.
5. **Backend** (`artifacts/api-server/src/`) registers all routes under `/api` via `src/routes/index.ts`. Each domain has its own route file.

### Backend Route Files

`artifacts/api-server/src/routes/` — one file per domain:
`health`, `dashboard`, `studies`, `vendors`, `ingestion`, `annotation`, `datasets`, `ai-models`, `assistant`, `audit`, `streaming`, `catalog`, `observability`, `control-tower`, `agentic`, `quality-checks`, `medgemma`

### Temporal Workflows

`lib/workers/src/` — single worker process running two task queues:
- `ingestion` queue → `workflows/ingestion.ts` → 6 activities: validateDicom, deidentify, scoreMetadata, checkProtocolCompliance, linkClinicalData, publishBatch
- `annotation` queue → `workflows/annotation.ts` → 5 activities: prepareAnnotationDataset, assignAnnotationTask, runStructuredAnnotation, validateAnnotationQuality, publishAnnotations

Both workflows attach `StudyId`, `BatchId`, `TriggeredBy` search attributes for cross-workflow lineage queries. The lineage endpoint (`GET /api/observability/lineage/:studyId`) queries Temporal for all workflows sharing a `StudyId`.

Search attributes must be registered once per Temporal namespace (see startup step 2 above).

### MedGemma / AI Image Analysis

`artifacts/api-server/src/routes/medgemma.ts` — SSE endpoint (`POST /api/medgemma/analyze`).

**Vertex AI path** (when `VERTEX_ENDPOINT_ID` + `GOOGLE_CLOUD_PROJECT` are set): calls the one-click deployed MedGemma endpoint using `chatCompletions` format via `:predict`. Uses `google-auth-library` with Application Default Credentials.

**Gemini API fallback** (local dev without Vertex vars): uses `@workspace/integrations-gemini-ai` with `GEMINI_API_KEY`.

The `lib/integrations-gemini-ai/src/client.ts` auto-detects which path to use based on `GOOGLE_CLOUD_PROJECT`.

### Database

Drizzle ORM schema in `lib/db/src/schema/`. Key tables: `studiesTable`, `ingestionBatchesTable`, `ingestionJobsTable`, `annotationBatchesTable`, `annotationJobsTable`, `imagingDatasetsTable`, `fairAssessmentsTable`, `aiModelsTable`, `auditEventsTable`.

Seed data: `artifacts/api-server/src/seed.ts`

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `PORT` | No | API server port (default 3001) |
| `GOOGLE_CLOUD_PROJECT` | For Vertex AI | GCP project ID (not number) |
| `GOOGLE_CLOUD_LOCATION` | For Vertex AI | Region, e.g. `us-central1` |
| `VERTEX_ENDPOINT_ID` | For Vertex AI | MedGemma endpoint ID |
| `VERTEX_ENDPOINT_DOMAIN` | For Vertex AI | Dedicated endpoint domain |
| `AI_INTEGRATIONS_GEMINI_API_KEY` | For Gemini fallback | Gemini API key |
| `AI_INTEGRATIONS_GEMINI_BASE_URL` | For Gemini fallback | Gemini API base URL |

### Brand Constants

- Roche deep blue: `#003DA5`
- Roche red: `#C60C30`
- All pages include a footer disclaimer ("not for clinical use")
- Research Assistant and MedGemma pages include "PROTOTYPE ONLY" disclaimers

## TypeScript Setup

All packages extend `tsconfig.base.json` at the root. Uses `"moduleResolution": "bundler"` and `"module": "esnext"`. The workspace uses `"customConditions": ["workspace"]` for package exports. Backend bundles to ESM via esbuild (`artifacts/api-server/build.mjs`). Frontend uses Vite + `@tailwindcss/vite`.
